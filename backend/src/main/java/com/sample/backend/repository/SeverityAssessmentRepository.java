package com.sample.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.SeverityAssessment;

@Repository
public interface SeverityAssessmentRepository extends JpaRepository<SeverityAssessment, Long> {

    List<SeverityAssessment> findByAffectedAreaIdOrderByAssessedAtDesc(Long affectedAreaId);
}
