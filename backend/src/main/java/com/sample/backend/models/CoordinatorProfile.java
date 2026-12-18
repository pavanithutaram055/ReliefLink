
package com.sample.backend.models;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "coordinator_profiles")
@Data
public class CoordinatorProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", unique = true, nullable = false)
    private Long userId;

    @Column(name = "assigned_district", length = 100)
    private String assignedDistrict;
}
