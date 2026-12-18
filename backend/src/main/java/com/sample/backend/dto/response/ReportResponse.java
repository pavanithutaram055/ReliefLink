package com.sample.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReportResponse {

    private String id;
    private String title;
    private String description;
    private String reportType;
    private String location;
    private Long submittedBy;
    private Long reliefRequestId;
    private String attachmentUrl;
    private String analysisStatus;
    private LocalDateTime createdAt;
}