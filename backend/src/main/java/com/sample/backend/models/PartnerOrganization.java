
package com.sample.backend.models;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "partner_organizations")
@Data
public class PartnerOrganization {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", unique = true, nullable = false)
    private Long userId;

    @Column(name = "organization_name", nullable = false, length = 150)
    private String organizationName;

    @Column(name = "registration_number", length = 100)
    private String registrationNumber;

    @Column(length = 255)
    private String address;

    @Column(name = "verification_status", length = 30)
    private String verificationStatus = "PENDING";
}
