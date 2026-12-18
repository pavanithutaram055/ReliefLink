package com.sample.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NGOResponse {

    private Long id;
    private String ngoName;
    private String registrationNumber;
    private String email;
    private String phone;
    private String address;
    private String website;
    private String description;
    private String contactPerson;
    private String verificationStatus;
    private LocalDateTime createdAt;
}