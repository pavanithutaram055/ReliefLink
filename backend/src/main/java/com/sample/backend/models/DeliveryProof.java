
package com.sample.backend.models;

import java.time.LocalDateTime;
import java.math.BigDecimal;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "delivery_proofs")
@Data
public class DeliveryProof {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "dispatch_task_id", nullable = false)
    private Long dispatchTaskId;

    @Column(name = "image_path", length = 500)
    private String imagePath;

    @Column(name = "quantity_delivered", precision = 12, scale = 2)
    private BigDecimal quantityDelivered;

    @Column(name = "acknowledgement_details", columnDefinition = "TEXT")
    private String acknowledgementDetails;

    @Column(name = "verification_status", length = 30)
    private String verificationStatus = "PENDING";

    @Column(name = "verified_by")
    private Long verifiedBy;

    @Column(name = "delivered_at")
    private LocalDateTime deliveredAt;
}
