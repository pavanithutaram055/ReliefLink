package com.sample.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VolunteerResponse {

    private Long id;
    private Long userId;
    private String volunteerName;
    private String email;
    private String phone;
    private String skills;
    private String experience;
    private String availability;
    private String preferredLocation;
    private String applicationStatus;
    private LocalDateTime createdAt;
}