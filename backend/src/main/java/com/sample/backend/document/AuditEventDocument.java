package com.sample.backend.document;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Document(collection = "audit_events")
@Data
public class AuditEventDocument {

    @Id
    private String id;

    private Long actorId;

    private String actorName;

    private String actorRole;

    @Indexed
    private String action;

    @Indexed
    private String entity;

    private String fromStatus;

    private String toStatus;

    private String details;

    @Indexed
    private Instant createdAt = Instant.now();
}
