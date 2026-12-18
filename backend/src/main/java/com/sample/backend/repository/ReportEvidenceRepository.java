package com.sample.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.ReportEvidence;

@Repository
public interface ReportEvidenceRepository extends JpaRepository<ReportEvidence, Long> {

    List<ReportEvidence> findByReportId(Long reportId);

    List<ReportEvidence> findBySha256Hash(String sha256Hash);
}
