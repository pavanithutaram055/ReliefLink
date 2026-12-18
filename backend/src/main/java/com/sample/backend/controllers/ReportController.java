package com.sample.backend.controllers;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.sample.backend.services.ReportService;

@RestController
@RequestMapping("/api")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/reports/fulfilment")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR','NGO')")
    public ResponseEntity<Map<String, Object>> getFulfilmentReport() {
        return ResponseEntity.ok(reportService.getFulfilmentReport());
    }

    @GetMapping("/public/overview")
    public ResponseEntity<Map<String, Object>> getPublicOverview() {
        return ResponseEntity.ok(reportService.getPublicOverview());
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> status = reportService.getHealthStatus();
        return ResponseEntity.ok(status);
    }
}
