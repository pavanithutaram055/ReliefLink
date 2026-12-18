package com.sample.backend.document;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Document(collection = "communication_threads")
@CompoundIndex(name = "idx_thread_type_ref", def = "{'threadType': 1, 'referenceId': 1, 'createdAt': 1}")
@Data
public class ThreadMessageDocument {

    @Id
    private String id;

    /** REPORT, NGO_REQUEST, or DISPATCH_TASK */
    private String threadType;

    private Long referenceId;

    private String referenceCode;

    private Long senderId;

    private String senderName;

    private String senderRole;

    private String messageType;

    private String message;

    private String attachment;

    private Instant createdAt = Instant.now();
}
