
package com.sample.backend.models;

import java.math.BigDecimal;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "volunteer_profiles")
@Data
public class VolunteerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", unique = true, nullable = false)
    private Long userId;

    @Column(length = 30)
    private String availability = "UNAVAILABLE";

    @Column(columnDefinition = "TEXT")
    private String skills;

    @Column(name = "vehicle_type", length = 50)
    private String vehicleType;

    @Column(name = "max_capacity", precision = 10, scale = 2)
    private BigDecimal maxCapacity;
}
