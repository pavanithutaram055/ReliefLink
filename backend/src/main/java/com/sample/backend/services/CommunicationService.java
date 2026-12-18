package com.sample.backend.services;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.sample.backend.document.AnnouncementDocument;
import com.sample.backend.document.ThreadMessageDocument;
import com.sample.backend.exception.BadRequestException;
import com.sample.backend.models.User;
import com.sample.backend.repository.mongodb.AnnouncementMongoRepository;
import com.sample.backend.repository.mongodb.ThreadMessageMongoRepository;

@Service
public class CommunicationService {

    private final ThreadMessageMongoRepository threadRepository;
    private final AnnouncementMongoRepository announcementRepository;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public CommunicationService(
            ThreadMessageMongoRepository threadRepository,
            AnnouncementMongoRepository announcementRepository,
            AuditService auditService,
            NotificationService notificationService) {
        this.threadRepository = threadRepository;
        this.announcementRepository = announcementRepository;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    public List<Map<String, Object>> getThreadMessages(String threadType, Long referenceId) {
        List<ThreadMessageDocument> docs = referenceId != null
                ? threadRepository.findByThreadTypeAndReferenceIdOrderByCreatedAtAsc(threadType, referenceId)
                : threadRepository.findByThreadTypeOrderByCreatedAtAsc(threadType);
        return docs.stream().map(this::threadToMap).toList();
    }

    public Map<String, Object> postThreadMessage(
            String threadType,
            Long referenceId,
            String messageType,
            String message,
            String attachment,
            User sender) {

        if (message == null || message.isBlank()) {
            throw new BadRequestException("message is required");
        }
        ThreadMessageDocument doc = new ThreadMessageDocument();
        doc.setThreadType(threadType);
        doc.setReferenceId(referenceId);
        doc.setReferenceCode(threadType + "-" + referenceId);
        doc.setSenderId(sender.getId());
        doc.setSenderName(sender.getFullName());
        doc.setSenderRole(sender.getRole().name());
        doc.setMessageType(messageType != null && !messageType.isBlank() ? messageType : "COMMENT");
        doc.setMessage(message.trim());
        doc.setAttachment(attachment);
        doc.setCreatedAt(Instant.now());

        ThreadMessageDocument saved = threadRepository.save(doc);
        auditService.record(sender, "THREAD_MESSAGE_" + threadType, threadType.toLowerCase() + "#" + referenceId,
                null, null, doc.getMessageType());
        return threadToMap(saved);
    }

    public List<Map<String, Object>> getAnnouncements(User viewer) {
        String role = viewer != null ? viewer.getRole().name() : "ALL";
        return announcementRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(a -> viewer == null || viewer.getRole() == User.Role.ADMIN
                        || a.getTargetRoles().contains("ALL") || a.getTargetRoles().contains(role))
                .map(this::announcementToMap)
                .toList();
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> broadcastAnnouncement(Map<String, Object> body, User admin) {
        String title = body.get("title") != null ? body.get("title").toString().trim() : null;
        String message = body.get("message") != null ? body.get("message").toString().trim() : null;
        if (title == null || title.isBlank() || message == null || message.isBlank()) {
            throw new BadRequestException("title and message are required");
        }
        List<String> targetRoles = new ArrayList<>();
        Object rawRoles = body.get("target_roles") != null ? body.get("target_roles") : body.get("targetRoles");
        if (rawRoles instanceof List<?> list && !list.isEmpty()) {
            for (Object item : list) {
                if (item != null && !item.toString().isBlank()) {
                    targetRoles.add(item.toString().trim().toUpperCase());
                }
            }
        }
        if (targetRoles.isEmpty()) {
            targetRoles.add("ALL");
        }
        String priority = body.get("priority") != null ? body.get("priority").toString().trim().toUpperCase() : "INFO";

        AnnouncementDocument doc = new AnnouncementDocument();
        doc.setTitle(title);
        doc.setMessage(message);
        doc.setTargetRoles(targetRoles);
        doc.setPriority(priority);
        doc.setSenderId(admin.getId());
        doc.setSenderName(admin.getFullName());
        doc.setSenderRole("ADMIN");
        doc.setCreatedAt(Instant.now());

        AnnouncementDocument saved = announcementRepository.save(doc);
        auditService.record(admin, "BROADCAST_ANNOUNCEMENT", "announcements#" + saved.getId(),
                null, priority, "[" + priority + "] To " + String.join(", ", targetRoles) + ": " + title);
        notificationService.notifyRoles(
                targetRoles,
                "ADMIN_ANNOUNCEMENT",
                "[" + priority + "] " + title,
                message,
                admin,
                null,
                "ANN-" + saved.getId(),
                "/notifications");

        return announcementToMap(saved);
    }

    private Map<String, Object> threadToMap(ThreadMessageDocument doc) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", doc.getId());
        m.put("thread_type", doc.getThreadType());
        if ("REPORT".equals(doc.getThreadType())) {
            m.put("report_id", doc.getReferenceId());
            m.put("report_code", doc.getReferenceCode());
        } else if ("NGO_REQUEST".equals(doc.getThreadType())) {
            m.put("ngo_request_id", doc.getReferenceId());
        } else if ("DISPATCH_TASK".equals(doc.getThreadType())) {
            m.put("dispatch_task_id", doc.getReferenceId());
        }
        m.put("sender_id", doc.getSenderId());
        m.put("sender_name", doc.getSenderName());
        m.put("sender_role", doc.getSenderRole());
        m.put("message_type", doc.getMessageType());
        m.put("message", doc.getMessage());
        m.put("attachment", doc.getAttachment());
        m.put("created_at", doc.getCreatedAt() != null ? doc.getCreatedAt().toString() : null);
        return m;
    }

    private Map<String, Object> announcementToMap(AnnouncementDocument doc) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", doc.getId());
        m.put("title", doc.getTitle());
        m.put("message", doc.getMessage());
        m.put("target_roles", doc.getTargetRoles());
        m.put("priority", doc.getPriority());
        m.put("sender_name", doc.getSenderName());
        m.put("sender_role", doc.getSenderRole());
        m.put("created_at", doc.getCreatedAt() != null ? doc.getCreatedAt().toString() : null);
        return m;
    }
}
