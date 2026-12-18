package com.sample.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.ReportMatch;

@Repository
public interface ReportMatchRepository extends JpaRepository<ReportMatch, Long> {

    List<ReportMatch> findByReportId(Long reportId);

    List<ReportMatch> findByReviewStatus(String reviewStatus);

    boolean existsByReportIdAndMatchedReportId(Long reportId, Long matchedReportId);
}
