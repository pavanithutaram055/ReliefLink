package com.sample.backend.models;

import java.math.BigDecimal;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "allocations")
@Data
public class Allocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "aid_need_id", nullable = false)
    private Long aidNeedId;

    @Column(name = "request_item_id", nullable = false)
    private Long requestItemId;

    @Column(name = "confirmed_quantity", precision = 12, scale = 2)
    private BigDecimal confirmedQuantity;

    @Column(name = "allocation_status", length = 30)
    private String allocationStatus = "CONFIRMED";
}
