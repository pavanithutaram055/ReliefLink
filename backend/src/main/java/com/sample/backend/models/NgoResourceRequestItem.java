
package com.sample.backend.models;

import java.math.BigDecimal;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "ngo_resource_request_items")
@Data
public class NgoResourceRequestItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "request_id", nullable = false)
    private Long requestId;

    @Column(name = "resource_offer_id", nullable = false)
    private Long resourceOfferId;

    @Column(name = "requested_quantity", precision = 12, scale = 2)
    private BigDecimal requestedQuantity;

    @Column(name = "offered_quantity", precision = 12, scale = 2)
    private BigDecimal offeredQuantity;
}
