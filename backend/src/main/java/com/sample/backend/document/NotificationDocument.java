package com.sample.backend.document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Document(collection = "notifications")
@Data
public class NotificationDocument {

    @Id
    private String id;

    @Indexed
    private List<String> targetRoles = new ArrayList<>();

    private Long targetUserId;

    private String type;

    private String title;

    private String message;

    private String senderName;

    private String senderRole;

    private Long relatedRequestId;

    private String relatedReportCode;

    private String link;

    private boolean read = false;

    private List<Long> readByUserIds = new ArrayList<>();

    @Indexed
    private Instant createdAt = Instant.now();
}
