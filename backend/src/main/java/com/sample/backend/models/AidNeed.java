
package com.sample.backend.models;

import java.math.BigDecimal;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "aid_needs")
@Data
public class AidNeed {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "affected_area_id", nullable = false)
    private Long affectedAreaId;

    @Column(name = "resource_name", length = 100)
    private String resourceName;

    @Column(name = "required_quantity", precision = 12, scale = 2)
    private BigDecimal requiredQuantity;

    @Column(name = "fulfilled_quantity", precision = 12, scale = 2)
    private BigDecimal fulfilledQuantity = BigDecimal.ZERO;

    @Column(length = 30)
    private String unit;

    @Column(length = 30)
    private String priority;

    @Column(length = 30)
    private String status = "OPEN";
}
