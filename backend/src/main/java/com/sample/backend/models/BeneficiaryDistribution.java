
package com.sample.backend.models;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "beneficiary_distributions")
@Data
public class BeneficiaryDistribution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "beneficiary_id", nullable = false)
    private Long beneficiaryId;

    @Column(name = "disaster_event_id", nullable = false)
    private Long disasterEventId;

    @Column(name = "affected_area_id")
    private Long affectedAreaId;

    @Column(name = "dispatch_task_id")
    private Long dispatchTaskId;

    @Column(name = "resource_type", length = 100)
    private String resourceType;

    @Column(precision = 12, scale = 2)
    private BigDecimal quantity;

    @Column(length = 30)
    private String unit;

    @Column(name = "verification_status", length = 30)
    private String verificationStatus = "PENDING";

    @Column(name = "approved_by")
    private Long approvedBy;

    @Column(name = "delivered_at")
    private LocalDateTime deliveredAt;

    @Column(columnDefinition = "TEXT")
    private String remarks;
}
