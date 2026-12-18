package com.sample.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.ReportVerification;

@Repository
public interface ReportVerificationRepository extends JpaRepository<ReportVerification, Long> {

    List<ReportVerification> findByReportId(Long reportId);
}
