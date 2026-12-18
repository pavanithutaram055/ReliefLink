package com.sample.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateResourceRequest {

    @NotBlank(message = "Resource name is required")
    private String resourceName;

    @NotBlank(message = "Resource category is required")
    private String category;

    private String description;

    private Integer quantity;

    private String unit;

    private String location;

    private Long ngoId;

    private String availabilityStatus;
}