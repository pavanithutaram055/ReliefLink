package com.sample.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.NeedReport;

@Repository
public interface NeedReportRepository extends JpaRepository<NeedReport, Long> {

    Optional<NeedReport> findByReportCode(String reportCode);

    List<NeedReport> findByReporterId(Long reporterId);

    List<NeedReport> findByReportStatus(String reportStatus);

    List<NeedReport> findByAffectedAreaId(Long affectedAreaId);
}
