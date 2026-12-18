
package com.sample.backend.models;

import java.math.BigDecimal;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "affected_areas")
@Data
public class AffectedArea {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "disaster_event_id")
    private Long disasterEventId;

    @Column(name = "area_name", length = 150)
    private String areaName;

    @Column(length = 100)
    private String district;

    @Column(length = 100)
    private String state;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitude;

    @Column(name = "severity_level", length = 30)
    private String severityLevel;

    @Column(name = "verification_status", length = 30)
    private String verificationStatus = "PENDING";
}
