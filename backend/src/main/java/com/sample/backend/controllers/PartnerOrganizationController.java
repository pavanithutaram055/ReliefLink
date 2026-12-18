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
import com.sample.backend.services.PartnerOrganizationService;

@RestController
@RequestMapping("/api")
public class PartnerOrganizationController {

    private final PartnerOrganizationService partnerService;
    private final SecurityUtils securityUtils;

    public PartnerOrganizationController(
            PartnerOrganizationService partnerService,
            SecurityUtils securityUtils) {
        this.partnerService = partnerService;
        this.securityUtils = securityUtils;
    }

    @GetMapping({"/partners", "/organizations"})
    public List<Map<String, Object>> getAll(
            @RequestParam(name = "verification_status", required = false) String status) {
        return partnerService.getAllOrganizations(status);
    }

    @GetMapping({"/partners/{id}", "/organizations/{id}"})
    public ResponseEntity<Map<String, Object>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(partnerService.getById(id));
    }

    @PostMapping({"/partners", "/organizations"})
    @PreAuthorize("hasAnyRole('NGO','ADMIN')")
    public ResponseEntity<Map<String, Object>> registerPartner(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(partnerService.registerPartner(body, securityUtils.getCurrentUser()));
    }

    @PutMapping({"/partners/{id}", "/organizations/{id}"})
    @PreAuthorize("hasAnyRole('NGO','ADMIN')")
    public ResponseEntity<Map<String, Object>> updatePartner(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(partnerService.updatePartner(id, body, securityUtils.getCurrentUser()));
    }

    @PostMapping(value = {"/partners/{id}/documents", "/organizations/{id}/documents"},
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('NGO','ADMIN')")
    public ResponseEntity<Map<String, Object>> uploadDocument(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(partnerService.uploadDocument(id, file, securityUtils.getCurrentUser()));
    }

    @PatchMapping({"/partners/{id}/verify", "/organizations/{id}/verify"})
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> verifyPartner(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String status = body.get("verification_status") != null
                ? body.get("verification_status").toString()
                : (body.get("status") != null ? body.get("status").toString() : null);
        String remarks = body.get("remarks") != null ? body.get("remarks").toString() : null;
        return ResponseEntity.ok(partnerService.verifyPartner(id, status, remarks, securityUtils.getCurrentUser()));
    }
}
