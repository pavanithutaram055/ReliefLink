package com.sample.backend.services;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.sample.backend.document.NotificationDocument;
import com.sample.backend.exception.ResourceNotFoundException;
import com.sample.backend.models.User;
import com.sample.backend.repository.mongodb.NotificationMongoRepository;

@Service
public class NotificationService {

    private final NotificationMongoRepository notificationRepository;

    public NotificationService(NotificationMongoRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public NotificationDocument notifyRoles(
            List<String> targetRoles,
            String type,
            String title,
            String message,
            User sender,
            Long relatedRequestId,
            String relatedReportCode,
            String link) {

        NotificationDocument doc = new NotificationDocument();
        doc.setTargetRoles(new ArrayList<>(targetRoles));
        doc.setType(type);
        doc.setTitle(title);
        doc.setMessage(message);
        doc.setSenderName(sender != null ? sender.getFullName() : "ReliefLink System");
        doc.setSenderRole(sender != null && sender.getRole() != null ? sender.getRole().name() : "SYSTEM");
        doc.setRelatedRequestId(relatedRequestId);
        doc.setRelatedReportCode(relatedReportCode);
        doc.setLink(link);
        doc.setRead(false);
        doc.setCreatedAt(Instant.now());
        return notificationRepository.save(doc);
    }

    public List<Map<String, Object>> getNotificationsForUser(User user) {
        String role = user.getRole().name();
        List<NotificationDocument> docs = notificationRepository
                .findByTargetRolesInOrderByCreatedAtDesc(List.of(role, "ALL"));

        return docs.stream()
                .filter(d -> d.getTargetUserId() == null || d.getTargetUserId().equals(user.getId()))
                .map(d -> toMap(d, user.getId()))
                .toList();
    }

    public Map<String, Object> markAsRead(String id, User user) {
        NotificationDocument doc = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found: " + id));
        if (!doc.getReadByUserIds().contains(user.getId())) {
            doc.getReadByUserIds().add(user.getId());
        }
        doc.setRead(true);
        return toMap(notificationRepository.save(doc), user.getId());
    }

    public void markAllAsRead(User user) {
        String role = user.getRole().name();
        List<NotificationDocument> docs = notificationRepository
                .findByTargetRolesInOrderByCreatedAtDesc(List.of(role, "ALL"));
        for (NotificationDocument doc : docs) {
            if (!doc.getReadByUserIds().contains(user.getId())) {
                doc.getReadByUserIds().add(user.getId());
            }
        }
        notificationRepository.saveAll(docs);
    }

    public Map<String, Object> toMap(NotificationDocument doc, Long userId) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", doc.getId());
        map.put("target_roles", doc.getTargetRoles());
        map.put("type", doc.getType());
        map.put("title", doc.getTitle());
        map.put("message", doc.getMessage());
        map.put("sender_name", doc.getSenderName());
        map.put("sender_role", doc.getSenderRole());
        map.put("related_request_id", doc.getRelatedRequestId());
        map.put("related_report_code", doc.getRelatedReportCode());
        map.put("created_at", doc.getCreatedAt() != null ? doc.getCreatedAt().toString() : null);
        boolean isRead = doc.isRead() || (userId != null && doc.getReadByUserIds().contains(userId));
        map.put("read", isRead);
        map.put("link", doc.getLink());
        return map;
    }
}
