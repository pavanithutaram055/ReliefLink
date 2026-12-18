package com.sample.backend.services;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.backend.exception.BadRequestException;
import com.sample.backend.exception.ResourceNotFoundException;
import com.sample.backend.models.AffectedArea;
import com.sample.backend.models.SeverityAssessment;
import com.sample.backend.models.User;
import com.sample.backend.repository.AffectedAreaRepository;
import com.sample.backend.repository.SeverityAssessmentRepository;

@Service
public class SeverityService {

    private final SeverityAssessmentRepository severityRepository;
    private final AffectedAreaRepository areaRepository;
    private final AuditService auditService;

    public SeverityService(
            SeverityAssessmentRepository severityRepository,
            AffectedAreaRepository areaRepository,
            AuditService auditService) {
        this.severityRepository = severityRepository;
        this.areaRepository = areaRepository;
        this.auditService = auditService;
    }

    public List<Map<String, Object>> getAllAssessments(Long areaId) {
        List<SeverityAssessment> list = areaId != null
                ? severityRepository.findByAffectedAreaIdOrderByAssessedAtDesc(areaId)
                : severityRepository.findAll();
        return list.stream().map(ApiMappers::severityAssessment).toList();
    }

    @Transactional
    public Map<String, Object> createAssessment(Map<String, Object> body, User coordinator) {
        Long areaId = lng(body, "affected_area_id", "affectedAreaId");
        if (areaId == null) {
            throw new BadRequestException("affected_area_id is required");
        }
        AffectedArea area = areaRepository.findById(areaId)
                .orElseThrow(() -> new ResourceNotFoundException("Affected area not found: " + areaId));

        int lifeThreat = boundedScore(body, 25, "life_threat_score", "lifeThreatScore");
        int foodWater = boundedScore(body, 20, "food_water_score", "foodWaterScore");
        int families = boundedScore(body, 15, "families_score", "familiesScore");
        int medicalShelter = boundedScore(body, 15, "medical_shelter_score", "medicalShelterScore");
        int accessibility = boundedScore(body, 15, "accessibility_score", "accessibilityScore");
        int timeSensitivity = boundedScore(body, 10, "time_sensitivity_score", "timeSensitivityScore");

        int total = lifeThreat + foodWater + families + medicalShelter + accessibility + timeSensitivity;

        boolean override = Boolean.TRUE.equals(body.get("coordinator_override"))
                || Boolean.TRUE.equals(body.get("coordinatorOverride"))
                || "true".equalsIgnoreCase(str(body, "coordinator_override", "coordinatorOverride"));
        String overrideReason = str(body, "override_reason", "overrideReason");
        String requestedLevel = str(body, "override_severity", "severity_level", "severityLevel");

        String level;
        if (override && requestedLevel != null && !requestedLevel.isBlank()) {
            level = requestedLevel.trim().toUpperCase();
        } else if (total >= 75) {
            level = "CRITICAL";
        } else if (total >= 55) {
            level = "HIGH";
        } else if (total >= 30) {
            level = "MODERATE";
        } else {
            level = "LOW";
        }

        SeverityAssessment assessment = new SeverityAssessment();
        assessment.setAffectedAreaId(areaId);
        assessment.setLifeThreatScore(lifeThreat);
        assessment.setFoodWaterScore(foodWater);
        assessment.setFamiliesScore(families);
        assessment.setMedicalShelterScore(medicalShelter);
        assessment.setAccessibilityScore(accessibility);
        assessment.setTimeSensitivityScore(timeSensitivity);
        assessment.setTotalScore(total);
        assessment.setSeverityLevel(level);
        assessment.setCoordinatorOverride(override);
        assessment.setOverrideReason(overrideReason);
        assessment.setAssessedBy(coordinator.getId());

        SeverityAssessment saved = severityRepository.save(assessment);

        String oldSeverity = area.getSeverityLevel();
        area.setSeverityLevel(level);
        areaRepository.save(area);

        auditService.record(coordinator, "SEVERITY_ASSESSED", "affected_areas#" + areaId,
                oldSeverity, level, "Total score " + total + "/100" + (override ? " (Coordinator override)" : ""));
        return ApiMappers.severityAssessment(saved);
    }

    private int boundedScore(Map<String, Object> body, int max, String... keys) {
        String raw = str(body, keys);
        if (raw == null) return 0;
        int val;
        try {
            val = Integer.parseInt(raw.trim());
        } catch (NumberFormatException e) {
            throw new BadRequestException("Invalid numeric score for " + keys[0]);
        }
        if (val < 0 || val > max) {
            throw new BadRequestException(keys[0] + " must be between 0 and " + max);
        }
        return val;
    }

    private String str(Map<String, Object> map, String... keys) {
        for (String k : keys) {
            Object v = map.get(k);
            if (v != null && !v.toString().isBlank()) return v.toString();
        }
        return null;
    }

    private Long lng(Map<String, Object> map, String... keys) {
        String s = str(map, keys);
        return s != null ? Long.valueOf(s) : null;
    }
}
