package com.sample.backend.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class NGORegistrationRequest {

    @NotBlank(message = "NGO name is required")
    private String ngoName;

    @NotBlank(message = "Registration number is required")
    private String registrationNumber;

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email")
    private String email;

    private String phone;

    private String address;

    private String website;

    private String description;

    private String contactPerson;
}