package com.sample.backend.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.sample.backend.security.SecurityUtils;
import com.sample.backend.services.BeneficiaryService;

@RestController
@RequestMapping("/api/beneficiaries")
public class BeneficiaryController {

    private final BeneficiaryService beneficiaryService;
    private final SecurityUtils securityUtils;

    public BeneficiaryController(BeneficiaryService beneficiaryService, SecurityUtils securityUtils) {
        this.beneficiaryService = beneficiaryService;
        this.securityUtils = securityUtils;
    }

    @GetMapping
    public List<Map<String, Object>> getAllBeneficiaries() {
        return beneficiaryService.getAllBeneficiaries(securityUtils.getCurrentUser());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getBeneficiary(@PathVariable Long id) {
        return ResponseEntity.ok(beneficiaryService.getBeneficiaryById(id, securityUtils.getCurrentUser()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<Map<String, Object>> createBeneficiary(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(beneficiaryService.createBeneficiary(body, securityUtils.getCurrentUser()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<Map<String, Object>> updateBeneficiary(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(beneficiaryService.updateBeneficiary(id, body, securityUtils.getCurrentUser()));
    }

    @GetMapping("/distributions")
    public List<Map<String, Object>> getDistributions(
            @RequestParam(name = "beneficiary_id", required = false) Long beneficiaryId) {
        return beneficiaryService.getDistributions(beneficiaryId);
    }

    @PostMapping("/distributions")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR','VOLUNTEER')")
    public ResponseEntity<Map<String, Object>> createDistribution(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(beneficiaryService.createDistribution(body, securityUtils.getCurrentUser()));
    }

    @PatchMapping("/distributions/{id}/verify")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<Map<String, Object>> verifyDistribution(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String status = body.get("verification_status") != null
                ? body.get("verification_status").toString()
                : (body.get("status") != null ? body.get("status").toString() : null);
        String remarks = body.get("remarks") != null ? body.get("remarks").toString() : null;
        return ResponseEntity.ok(
                beneficiaryService.verifyDistribution(id, status, remarks, securityUtils.getCurrentUser()));
    }
}
