package com.sample.backend.document;

import java.time.Instant;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Document(collection = "report_analysis")
@Data
public class ReportAnalysisDocument {

    @Id
    private String id;

    @Indexed(unique = true)
    private Long reportId;

    private String reportCode;

    private List<String> extractedKeywords;

    private List<String> sha256Hashes;

    private List<String> perceptualHashes;

    private Double latitude;

    private Double longitude;

    private Double maxSimilarityScore;

    private String analysisSummary;

    private Instant analyzedAt = Instant.now();
}
