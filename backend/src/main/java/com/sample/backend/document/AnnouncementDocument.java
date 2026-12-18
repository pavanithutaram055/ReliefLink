package com.sample.backend.document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Document(collection = "announcements")
@Data
public class AnnouncementDocument {

    @Id
    private String id;

    private String title;

    private String message;

    private List<String> targetRoles = new ArrayList<>();

    private String priority = "INFO";

    private Long senderId;

    private String senderName;

    private String senderRole = "ADMIN";

    @Indexed
    private Instant createdAt = Instant.now();
}
