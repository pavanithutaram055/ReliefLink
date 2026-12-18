package com.sample.backend.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.sample.backend.security.SecurityUtils;
import com.sample.backend.services.DisasterService;
import com.sample.backend.services.SeverityService;

@RestController
@RequestMapping("/api")
public class DisasterController {

    private final DisasterService disasterService;
    private final SeverityService severityService;
    private final SecurityUtils securityUtils;

    public DisasterController(
            DisasterService disasterService,
            SeverityService severityService,
            SecurityUtils securityUtils) {
        this.disasterService = disasterService;
        this.severityService = severityService;
        this.securityUtils = securityUtils;
    }

    @GetMapping("/disasters")
    public List<Map<String, Object>> getAllDisasters() {
        return disasterService.getAllDisasters();
    }

    @GetMapping("/disasters/{id}")
    public ResponseEntity<Map<String, Object>> getDisaster(@PathVariable Long id) {
        return ResponseEntity.ok(disasterService.getDisasterById(id));
    }

    @PostMapping("/disasters")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<Map<String, Object>> createDisaster(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(disasterService.createDisaster(body, securityUtils.getCurrentUser()));
    }

    @PutMapping("/disasters/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<Map<String, Object>> updateDisaster(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(disasterService.updateDisaster(id, body, securityUtils.getCurrentUser()));
    }

    @GetMapping({"/disasters/affected-areas", "/disasters/areas"})
    public List<Map<String, Object>> getAllAffectedAreas(
            @RequestParam(name = "disaster_event_id", required = false) Long disasterEventId,
            @RequestParam(required = false) String district) {
        return disasterService.getAllAffectedAreas(disasterEventId, district);
    }

    @GetMapping({"/disasters/affected-areas/{id}", "/disasters/areas/{id}"})
    public ResponseEntity<Map<String, Object>> getAffectedArea(@PathVariable Long id) {
        return ResponseEntity.ok(disasterService.getAffectedAreaById(id));
    }

    @PostMapping({"/disasters/affected-areas", "/disasters/areas"})
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<Map<String, Object>> createAffectedArea(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(disasterService.createAffectedArea(body, securityUtils.getCurrentUser()));
    }

    @GetMapping("/severity-assessments")
    public List<Map<String, Object>> getSeverityAssessments(
            @RequestParam(name = "affected_area_id", required = false) Long areaId) {
        return severityService.getAllAssessments(areaId);
    }

    @PostMapping("/severity-assessments")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<Map<String, Object>> createSeverityAssessment(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(severityService.createAssessment(body, securityUtils.getCurrentUser()));
    }

    @GetMapping("/weather/observations")
    public List<Map<String, Object>> getWeatherObservations(@RequestParam(required = false) String district) {
        return disasterService.getWeatherObservations(district);
    }

    @PostMapping("/weather/observations")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<Map<String, Object>> createWeatherObservation(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(disasterService.createWeatherObservation(body, securityUtils.getCurrentUser()));
    }

    @PatchMapping("/weather/observations/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<Map<String, Object>> saveWeatherReview(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String notes = body.get("review_notes") != null
                ? body.get("review_notes").toString()
                : (body.get("reviewNotes") != null ? body.get("reviewNotes").toString() : "");
        return ResponseEntity.ok(disasterService.updateWeatherReview(id, notes, securityUtils.getCurrentUser()));
    }
}
