package com.sample.backend.dto.request;

import lombok.Data;

@Data
public class UpdateReliefRequest {

    private String title;

    private String description;

    private String location;

    private String disasterType;

    private String priority;

    private String status;

    private Integer peopleAffected;

    private String requiredResources;
}