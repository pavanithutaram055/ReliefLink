package com.sample.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateReportRequest {

    @NotBlank(message = "Report title is required")
    private String title;

    @NotBlank(message = "Report description is required")
    private String description;

    private String reportType;

    private String location;

    private Long reliefRequestId;

    private String attachmentUrl;
}