
package com.sample.backend.models;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "weather_observations")
@Data
public class WeatherObservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "affected_area_id")
    private Long affectedAreaId;

    @Column(length = 50)
    private String source = "IMD";

    @Column(length = 100)
    private String district;

    @Column(name = "warning_type", length = 100)
    private String warningType;

    @Column(name = "warning_level", length = 50)
    private String warningLevel;

    @Column(name = "issued_at")
    private LocalDateTime issuedAt;

    @Column(name = "valid_until")
    private LocalDateTime validUntil;

    @Column(name = "source_url", length = 500)
    private String sourceUrl;

    @Column(name = "review_notes", columnDefinition = "TEXT")
    private String reviewNotes;

    @Column(name = "reviewed_by")
    private Long reviewedBy;
}
