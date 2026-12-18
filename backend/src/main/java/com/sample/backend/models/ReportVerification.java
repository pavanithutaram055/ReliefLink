
package com.sample.backend.models;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "report_verifications")
@Data
public class ReportVerification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "report_id", nullable = false)
    private Long reportId;

    @Column(name = "coordinator_id", nullable = false)
    private Long coordinatorId;

    @Column(length = 30)
    private String decision;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "verified_at", insertable = false, updatable = false)
    private LocalDateTime verifiedAt;
}
