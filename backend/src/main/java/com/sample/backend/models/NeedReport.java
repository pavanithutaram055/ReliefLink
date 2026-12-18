
package com.sample.backend.models;

import java.time.LocalDateTime;
import java.math.BigDecimal;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "need_reports")
@Data
public class NeedReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "report_code", unique = true, length = 30)
    private String reportCode;

    @Column(name = "reporter_id", nullable = false)
    private Long reporterId;

    @Column(name = "affected_area_id")
    private Long affectedAreaId;

    @Column(name = "disaster_event_id")
    private Long disasterEventId;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "estimated_families")
    private Integer estimatedFamilies;

    @Column(length = 255)
    private String address;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitude;

    @Column(name = "report_status", length = 30)
    private String reportStatus = "PENDING";

    @Column(name = "reported_at", insertable = false, updatable = false)
    private LocalDateTime reportedAt;
}
