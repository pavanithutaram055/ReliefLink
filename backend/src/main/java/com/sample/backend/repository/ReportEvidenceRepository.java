package com.sample.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.sample.backend.models.ReportEvidence;

@Repository
public interface ReportEvidenceRepository
        extends JpaRepository<ReportEvidence, Long> {
}