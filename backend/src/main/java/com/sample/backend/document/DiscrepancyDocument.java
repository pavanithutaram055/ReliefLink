package com.sample.backend.document;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Document(collection = "discrepancy_reports")
@Data
public class DiscrepancyDocument {

    @Id
    private String id;

    private String reportCode;

    private String category;

    private String severity;

    private String description;

    private Long reportedById;

    private String reportedByName;

    private String reportedByRole;

    private String status = "OPEN";

    @Indexed
    private Instant createdAt = Instant.now();
}
