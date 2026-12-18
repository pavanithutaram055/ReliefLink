
package com.sample.backend.models;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "delivery_plans")
@Data
public class DeliveryPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "affected_area_id", nullable = false)
    private Long affectedAreaId;

    @Column(name = "created_by", nullable = false)
    private Long createdBy;

    @Column(name = "plan_status", length = 30)
    private String planStatus = "PLANNED";

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;
}
