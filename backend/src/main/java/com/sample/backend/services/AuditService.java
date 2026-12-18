package com.sample.backend.services;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.sample.backend.document.AuditEventDocument;
import com.sample.backend.models.User;
import com.sample.backend.repository.mongodb.AuditEventMongoRepository;

@Service
public class AuditService {

    private final AuditEventMongoRepository auditRepository;

    public AuditService(AuditEventMongoRepository auditRepository) {
        this.auditRepository = auditRepository;
    }

    public AuditEventDocument record(
            User actor,
            String action,
            String entity,
            String fromStatus,
            String toStatus,
            String details) {

        AuditEventDocument doc = new AuditEventDocument();
        if (actor != null) {
            doc.setActorId(actor.getId());
            doc.setActorName(actor.getFullName());
            doc.setActorRole(actor.getRole() != null ? actor.getRole().name() : "SYSTEM");
        } else {
            doc.setActorName("ReliefLink System");
            doc.setActorRole("SYSTEM");
        }
        doc.setAction(action);
        doc.setEntity(entity);
        doc.setFromStatus(fromStatus);
        doc.setToStatus(toStatus);
        doc.setDetails(details);
        doc.setCreatedAt(Instant.now());
        return auditRepository.save(doc);
    }

    public List<Map<String, Object>> getAllAuditEvents() {
        return auditRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toMap)
                .toList();
    }

    public Map<String, Object> toMap(AuditEventDocument doc) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", doc.getId());
        map.put("actor_id", doc.getActorId());
        map.put("actor_name", doc.getActorName());
        map.put("actor_role", doc.getActorRole());
        map.put("action", doc.getAction());
        map.put("entity", doc.getEntity());
        map.put("from_status", doc.getFromStatus());
        map.put("to_status", doc.getToStatus());
        map.put("details", doc.getDetails());
        map.put("created_at", doc.getCreatedAt() != null ? doc.getCreatedAt().toString() : null);
        return map;
    }
}
