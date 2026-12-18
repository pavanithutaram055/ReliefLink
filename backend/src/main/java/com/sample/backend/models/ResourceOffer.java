
package com.sample.backend.models;

import java.math.BigDecimal;
import java.time.LocalDate;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "resource_offers")
@Data
public class ResourceOffer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ngo_id", nullable = false)
    private Long ngoId;

    @Column(name = "resource_name", length = 100)
    private String resourceName;

    @Column(name = "total_quantity", precision = 12, scale = 2)
    private BigDecimal totalQuantity;

    @Column(name = "reserved_quantity", precision = 12, scale = 2)
    private BigDecimal reservedQuantity = BigDecimal.ZERO;

    @Column(length = 30)
    private String unit;

    @Column(name = "expiry_date")
    private LocalDate expiryDate;

    @Column(name = "availability_status", length = 30)
    private String availabilityStatus;
}
