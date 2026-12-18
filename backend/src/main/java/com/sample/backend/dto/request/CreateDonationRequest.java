package com.sample.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class CreateDonationRequest {

    @NotNull(message = "Donation amount is required")
    @Positive(message = "Donation amount must be positive")
    private Double amount;

    private String donationType;

    private String paymentMethod;

    private String transactionId;

    private String message;
}