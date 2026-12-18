package com.sample.backend.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.sample.backend.security.SecurityUtils;
import com.sample.backend.services.VolunteerService;

@RestController
@RequestMapping("/api/volunteers")
public class VolunteerController {

    private final VolunteerService volunteerService;
    private final SecurityUtils securityUtils;

    public VolunteerController(VolunteerService volunteerService, SecurityUtils securityUtils) {
        this.volunteerService = volunteerService;
        this.securityUtils = securityUtils;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR','VOLUNTEER')")
    public List<Map<String, Object>> getAllVolunteers() {
        return volunteerService.getAllVolunteers();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR','VOLUNTEER')")
    public ResponseEntity<Map<String, Object>> getVolunteer(@PathVariable Long id) {
        return ResponseEntity.ok(volunteerService.getVolunteerById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','VOLUNTEER')")
    public ResponseEntity<Map<String, Object>> updateVolunteer(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(volunteerService.updateVolunteer(id, body, securityUtils.getCurrentUser()));
    }

    @PatchMapping("/{id}/availability")
    @PreAuthorize("hasAnyRole('ADMIN','VOLUNTEER')")
    public ResponseEntity<Map<String, Object>> updateAvailability(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String availability = body.get("availability") != null ? body.get("availability").toString() : null;
        return ResponseEntity.ok(volunteerService.updateAvailability(id, availability, securityUtils.getCurrentUser()));
    }
}
