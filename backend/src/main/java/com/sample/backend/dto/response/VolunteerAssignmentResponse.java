package com.sample.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VolunteerAssignmentResponse {

    private Long assignmentId;
    private Long volunteerId;
    private Long reliefRequestId;
    private String volunteerName;
    private String reliefTitle;
    private String status;
    private String message;
}