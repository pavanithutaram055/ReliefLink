package com.sample.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReliefListResponse {

    private List<ReliefResponse> reliefRequests;
    private int totalRequests;
    private int currentPage;
    private int totalPages;
}