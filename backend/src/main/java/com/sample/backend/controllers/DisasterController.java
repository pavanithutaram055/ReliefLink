package com.sample.backend.controllers;

import com.sample.backend.models.DisasterEvent;
import com.sample.backend.models.AffectedArea;
import com.sample.backend.repository.DisasterEventRepository;
import com.sample.backend.repository.AffectedAreaRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/disasters")
public class DisasterController {

    private final DisasterEventRepository disasterRepository;
    private final AffectedAreaRepository areaRepository;

    public DisasterController(
            DisasterEventRepository disasterRepository,
            AffectedAreaRepository areaRepository) {
        this.disasterRepository = disasterRepository;
        this.areaRepository = areaRepository;
    }

    @GetMapping
    public List<DisasterEvent> getAllDisasters() {
        return disasterRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<DisasterEvent> getDisaster(
            @PathVariable Long id) {
        return disasterRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public DisasterEvent createDisaster(
            @RequestBody DisasterEvent disaster) {
        return disasterRepository.save(disaster);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DisasterEvent> updateDisaster(
            @PathVariable Long id,
            @RequestBody DisasterEvent updated) {

        return disasterRepository.findById(id).map(disaster -> {
            disaster.setDisasterName(updated.getDisasterName());
            disaster.setDisasterType(updated.getDisasterType());
            disaster.setStartDate(updated.getStartDate());
            disaster.setEndDate(updated.getEndDate());
            disaster.setStatus(updated.getStatus());

            return ResponseEntity.ok(disasterRepository.save(disaster));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/areas")
    public List<AffectedArea> getAllAffectedAreas() {
        return areaRepository.findAll();
    }

    @GetMapping("/areas/{id}")
    public ResponseEntity<AffectedArea> getAffectedArea(
            @PathVariable Long id) {
        return areaRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/areas")
    public AffectedArea createAffectedArea(
            @RequestBody AffectedArea area) {
        return areaRepository.save(area);
    }

    @PutMapping("/areas/{id}")
    public ResponseEntity<AffectedArea> updateAffectedArea(
            @PathVariable Long id,
            @RequestBody AffectedArea updated) {

        return areaRepository.findById(id).map(area -> {
            area.setDisasterEventId(updated.getDisasterEventId());
            area.setAreaName(updated.getAreaName());
            area.setDistrict(updated.getDistrict());
            area.setState(updated.getState());
            area.setLatitude(updated.getLatitude());
            area.setLongitude(updated.getLongitude());
            area.setSeverityLevel(updated.getSeverityLevel());
            area.setVerificationStatus(updated.getVerificationStatus());

            return ResponseEntity.ok(areaRepository.save(area));
        }).orElse(ResponseEntity.notFound().build());
    }
}
