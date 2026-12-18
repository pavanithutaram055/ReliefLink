
package com.sample.backend.models;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "beneficiaries")
@Data
public class Beneficiary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "beneficiary_code", unique = true, length = 30)
    private String beneficiaryCode;

    @Column(name = "household_name", length = 150)
    private String householdName;

    @Column(name = "household_size")
    private Integer householdSize;

    @Column(length = 100)
    private String village;

    @Column(name = "contact_number", length = 20)
    private String contactNumber;
}
