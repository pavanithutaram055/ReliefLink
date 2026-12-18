package com.sample.backend.dto.request;

import lombok.Data;

@Data
public class UpdateResourceRequest {

    private String resourceName;

    private String category;

    private String description;

    private Integer quantity;

    private String unit;

    private String location;

    private String availabilityStatus;
}