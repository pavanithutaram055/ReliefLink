
package com.sample.backend.models;

import java.time.LocalDateTime;
import java.math.BigDecimal;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "report_evidence")
@Data
public class ReportEvidence {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "report_id", nullable = false)
    private Long reportId;

    @Column(name = "image_path", length = 500)
    private String imagePath;

    @Column(name = "sha256_hash", length = 64)
    private String sha256Hash;

    @Column(name = "perceptual_hash", length = 64)
    private String perceptualHash;

    @Column(name = "capture_date")
    private LocalDateTime captureDate;

    @Column(name = "uploaded_at", insertable = false, updatable = false)
    private LocalDateTime uploadedAt;

    @Column(name = "gps_latitude", precision = 10, scale = 7)
    private BigDecimal gpsLatitude;

    @Column(name = "gps_longitude", precision = 10, scale = 7)
    private BigDecimal gpsLongitude;

    @Column(name = "verification_status", length = 30)
    private String verificationStatus;
}
