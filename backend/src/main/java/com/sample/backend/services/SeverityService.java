
package com.sample.backend.services;

import java.util.List;

import org.springframework.stereotype.Service;

import com.sample.backend.models.SeverityAssessment;
import com.sample.backend.repository.SeverityAssessmentRepository;
import com.sample.backend.repository.AffectedAreaRepository;

@Service
public class SeverityService {

    private final SeverityAssessmentRepository severityRepository;
    private final AffectedAreaRepository areaRepository;

    public SeverityService(
            SeverityAssessmentRepository severityRepository,
            AffectedAreaRepository areaRepository) {

        this.severityRepository = severityRepository;
        this.areaRepository = areaRepository;
    }

    public List<SeverityAssessment> getAllAssessments() {
        return severityRepository.findAll();
    }

    public List<SeverityAssessment> getAssessmentsByArea(Long areaId) {

        return severityRepository.findAll().stream()
                .filter(a -> a.getAffectedAreaId().equals(areaId))
                .toList();
    }

    public SeverityAssessment createAssessment(
            SeverityAssessment assessment) {

        areaRepository.findById(assessment.getAffectedAreaId())
                .orElseThrow(() ->
                    new IllegalArgumentException("Affected area not found"));

        int total =
                score(assessment.getLifeThreatScore()) +
                score(assessment.getFoodWaterScore()) +
                score(assessment.getFamiliesScore()) +
                score(assessment.getMedicalShelterScore()) +
                score(assessment.getAccessibilityScore()) +
                score(assessment.getTimeSensitivityScore());

        assessment.setTotalScore(total);

        if (assessment.getCoordinatorOverride() == null ||
                !assessment.getCoordinatorOverride()) {

            if (total >= 25) {
                assessment.setSeverityLevel("CRITICAL");
            } else if (total >= 19) {
                assessment.setSeverityLevel("HIGH");
            } else if (total >= 12) {
                assessment.setSeverityLevel("MEDIUM");
            } else {
                assessment.setSeverityLevel("LOW");
            }
        }

        return severityRepository.save(assessment);
    }

    private int score(Integer value) {

        if (value == null) {
            return 0;
        }

        if (value < 0 || value > 5) {
            throw new IllegalArgumentException(
                "Each severity score must be between 0 and 5");
        }

        return value;
    }
}
