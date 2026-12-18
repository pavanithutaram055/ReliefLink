package com.sample.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ResourceResponse {

    private Long id;
    private String resourceName;
    private String category;
    private String description;
    private Integer quantity;
    private String unit;
    private String location;
    private Long ngoId;
    private String availabilityStatus;
    private LocalDateTime createdAt;
}