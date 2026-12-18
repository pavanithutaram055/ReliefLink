package com.sample.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateReliefRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    @NotBlank(message = "Location is required")
    private String location;

    private String disasterType;

    private String priority;

    private Integer peopleAffected;

    private String requiredResources;

    private Double latitude;

    private Double longitude;
}