
package com.sample.backend.models;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "severity_assessments")
@Data
public class SeverityAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "affected_area_id", nullable = false)
    private Long affectedAreaId;

    @Column(name = "life_threat_score")
    private Integer lifeThreatScore;

    @Column(name = "food_water_score")
    private Integer foodWaterScore;

    @Column(name = "families_score")
    private Integer familiesScore;

    @Column(name = "medical_shelter_score")
    private Integer medicalShelterScore;

    @Column(name = "accessibility_score")
    private Integer accessibilityScore;

    @Column(name = "time_sensitivity_score")
    private Integer timeSensitivityScore;

    @Column(name = "total_score")
    private Integer totalScore;

    @Column(name = "severity_level", length = 30)
    private String severityLevel;

    @Column(name = "coordinator_override", columnDefinition = "TINYINT(1)")
    private Boolean coordinatorOverride = false;

    @Column(name = "override_reason", columnDefinition = "TEXT")
    private String overrideReason;

    @Column(name = "assessed_by")
    private Long assessedBy;

    @Column(name = "assessed_at", insertable = false, updatable = false)
    private LocalDateTime assessedAt;
}
