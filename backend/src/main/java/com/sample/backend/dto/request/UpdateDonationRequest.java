package com.sample.backend.dto.request;

import lombok.Data;

@Data
public class UpdateDonationRequest {

    private String paymentStatus;

    private String transactionId;

    private String message;
}