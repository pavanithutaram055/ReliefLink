package com.sample.backend.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.sample.backend.security.SecurityUtils;
import com.sample.backend.services.NeedReportService;

@RestController
@RequestMapping("/api/need-reports")
public class NeedReportController {

    private final NeedReportService needReportService;
    private final SecurityUtils securityUtils;

    public NeedReportController(NeedReportService needReportService, SecurityUtils securityUtils) {
        this.needReportService = needReportService;
        this.securityUtils = securityUtils;
    }

    @GetMapping
    public List<Map<String, Object>> getAllReports(
            @RequestParam(required = false) String status,
            @RequestParam(name = "reporter_id", required = false) Long reporterId) {
        return needReportService.getAllReports(status, reporterId, securityUtils.getCurrentUser());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getReport(@PathVariable Long id) {
        return ResponseEntity.ok(needReportService.getReportById(id, securityUtils.getCurrentUser()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('USER','VOLUNTEER','COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> createReport(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(needReportService.createReport(body, securityUtils.getCurrentUser()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String status = body.get("report_status") != null
                ? body.get("report_status").toString()
                : (body.get("status") != null ? body.get("status").toString() : null);
        return ResponseEntity.ok(needReportService.updateStatus(id, status, securityUtils.getCurrentUser()));
    }

    @PatchMapping("/{id}/clarify")
    public ResponseEntity<Map<String, Object>> clarifyReport(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(needReportService.clarifyReport(id, body, securityUtils.getCurrentUser()));
    }

    @GetMapping("/evidence")
    public List<Map<String, Object>> getAllEvidence() {
        return needReportService.getAllEvidence();
    }

    @GetMapping("/{id}/evidence")
    public List<Map<String, Object>> getEvidenceForReport(@PathVariable Long id) {
        return needReportService.getEvidenceForReport(id);
    }

    @PostMapping(value = "/{id}/evidence", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> uploadEvidence(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            @RequestParam(name = "gps_latitude", required = false) Double lat,
            @RequestParam(name = "gps_longitude", required = false) Double lng) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(needReportService.uploadEvidence(id, file, lat, lng, securityUtils.getCurrentUser()));
    }

    @GetMapping("/verifications")
    public List<Map<String, Object>> getAllVerifications() {
        return needReportService.getAllVerifications();
    }

    @GetMapping("/{id}/verifications")
    public List<Map<String, Object>> getVerifications(@PathVariable Long id) {
        return needReportService.getVerificationsForReport(id);
    }

    @PostMapping("/{id}/verifications")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> verifyReport(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String decision = body.get("decision") != null ? body.get("decision").toString() : null;
        String remarks = body.get("remarks") != null ? body.get("remarks").toString() : null;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(needReportService.verifyReport(id, decision, remarks, securityUtils.getCurrentUser()));
    }

    @GetMapping("/matches")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public List<Map<String, Object>> getMatches(
            @RequestParam(name = "review_status", required = false) String reviewStatus) {
        return needReportService.getMatches(reviewStatus);
    }

    @PatchMapping("/matches/{matchId}")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<Map<String, Object>> reviewMatch(
            @PathVariable Long matchId,
            @RequestBody Map<String, Object> body) {
        String reviewStatus = body.get("review_status") != null
                ? body.get("review_status").toString()
                : (body.get("status") != null ? body.get("status").toString() : null);
        String remarks = body.get("remarks") != null
                ? body.get("remarks").toString()
                : (body.get("note") != null ? body.get("note").toString() : null);
        return ResponseEntity.ok(needReportService.reviewMatch(matchId, reviewStatus, remarks, securityUtils.getCurrentUser()));
    }

    @GetMapping("/discrepancies")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR','VOLUNTEER')")
    public List<Map<String, Object>> getDiscrepancies() {
        return needReportService.getDiscrepancies();
    }

    @PostMapping("/discrepancies")
    public ResponseEntity<Map<String, Object>> reportDiscrepancy(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(needReportService.reportDiscrepancy(body, securityUtils.getCurrentUser()));
    }
}
