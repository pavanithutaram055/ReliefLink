package com.sample.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class VolunteerApplicationRequest {

    @NotBlank(message = "Skills are required")
    private String skills;

    private String experience;

    private String availability;

    private String preferredLocation;

    private String emergencyContact;

    private String motivation;
}