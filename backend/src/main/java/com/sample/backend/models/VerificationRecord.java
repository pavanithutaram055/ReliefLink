
package com.sample.backend.models;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "verification_records")
@Data
public class VerificationRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "verified_by", nullable = false)
    private Long verifiedBy;

    @Column(name = "verification_type", length = 50)
    private String verificationType;

    @Column(length = 30)
    private String status;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "verified_at", insertable = false, updatable = false)
    private LocalDateTime verifiedAt;
}
