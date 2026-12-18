
package com.sample.backend.models;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "dispatch_assignments")
@Data
public class DispatchAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "dispatch_task_id", nullable = false)
    private Long dispatchTaskId;

    @Column(name = "volunteer_id", nullable = false)
    private Long volunteerId;

    @Column(name = "assignment_status", length = 30)
    private String assignmentStatus;

    @Column(name = "decline_reason", columnDefinition = "TEXT")
    private String declineReason;

    @Column(name = "assigned_at", insertable = false, updatable = false)
    private LocalDateTime assignedAt;
}
