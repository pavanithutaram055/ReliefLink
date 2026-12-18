package com.sample.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DonationResponse {

    private Long id;
    private Long donorId;
    private String donorName;
    private Double amount;
    private String donationType;
    private String paymentMethod;
    private String paymentStatus;
    private String transactionId;
    private String message;
    private LocalDateTime createdAt;
}