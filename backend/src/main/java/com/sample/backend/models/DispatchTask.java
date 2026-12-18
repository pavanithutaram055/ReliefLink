
package com.sample.backend.models;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "dispatch_tasks")
@Data
public class DispatchTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "delivery_plan_id", nullable = false)
    private Long deliveryPlanId;

    @Column(name = "volunteer_id")
    private Long volunteerId;

    @Column(name = "pickup_location", length = 255)
    private String pickupLocation;

    @Column(length = 255)
    private String destination;

    @Column(name = "task_status", length = 30)
    private String taskStatus = "OFFERED";

    @Column(name = "assigned_at", insertable = false, updatable = false)
    private LocalDateTime assignedAt;
}
