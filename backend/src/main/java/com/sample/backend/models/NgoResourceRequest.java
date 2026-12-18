
package com.sample.backend.models;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "ngo_resource_requests")
@Data
public class NgoResourceRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "aid_need_id", nullable = false)
    private Long aidNeedId;

    @Column(name = "ngo_id", nullable = false)
    private Long ngoId;

    @Column(name = "requested_by", nullable = false)
    private Long requestedBy;

    @Column(name = "response_status", length = 30)
    private String responseStatus = "PENDING";

    @Column(name = "coordinator_decision", length = 30)
    private String coordinatorDecision = "AWAITING_REVIEW";

    @Column(name = "requested_at", insertable = false, updatable = false)
    private LocalDateTime requestedAt;
}
