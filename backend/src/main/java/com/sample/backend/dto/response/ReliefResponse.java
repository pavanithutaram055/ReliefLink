package com.sample.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReliefResponse {

    private Long id;
    private String title;
    private String description;
    private String location;
    private String disasterType;
    private String priority;
    private Integer peopleAffected;
    private String requiredResources;
    private String status;
    private Double latitude;
    private Double longitude;
    private LocalDateTime createdAt;
}