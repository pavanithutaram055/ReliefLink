
package com.sample.backend.models;

import java.math.BigDecimal;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "report_matches")
@Data
public class ReportMatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "report_id", nullable = false)
    private Long reportId;

    @Column(name = "matched_report_id", nullable = false)
    private Long matchedReportId;

    @Column(name = "similarity_score", precision = 5, scale = 2)
    private BigDecimal similarityScore;

    @Column(name = "match_reason", columnDefinition = "TEXT")
    private String matchReason;

    @Column(name = "review_status", length = 30)
    private String reviewStatus = "PENDING";

    @Column(name = "reviewed_by")
    private Long reviewedBy;
}
