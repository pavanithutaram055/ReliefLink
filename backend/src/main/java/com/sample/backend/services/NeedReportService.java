
package com.sample.backend.services;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.backend.models.NeedReport;
import com.sample.backend.models.ReportEvidence;
import com.sample.backend.models.ReportMatch;
import com.sample.backend.models.ReportVerification;

import com.sample.backend.repository.NeedReportRepository;
import com.sample.backend.repository.ReportEvidenceRepository;
import com.sample.backend.repository.ReportMatchRepository;
import com.sample.backend.repository.ReportVerificationRepository;

@Service
public class NeedReportService {

    private final NeedReportRepository reportRepository;
    private final ReportEvidenceRepository evidenceRepository;
    private final ReportMatchRepository matchRepository;
    private final ReportVerificationRepository verificationRepository;

    public NeedReportService(
            NeedReportRepository reportRepository,
            ReportEvidenceRepository evidenceRepository,
            ReportMatchRepository matchRepository,
            ReportVerificationRepository verificationRepository) {

        this.reportRepository = reportRepository;
        this.evidenceRepository = evidenceRepository;
        this.matchRepository = matchRepository;
        this.verificationRepository = verificationRepository;
    }

    public List<NeedReport> getAllReports() {
        return reportRepository.findAll();
    }

    public NeedReport getReportById(Long id) {
        return reportRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException("Need report not found"));
    }

    @Transactional
    public NeedReport createReport(NeedReport report) {

        if (report.getReporterId() == null) {
            throw new IllegalArgumentException("Reporter ID is required");
        }

        report.setReportStatus("PENDING");

        if (report.getReportCode() == null ||
                report.getReportCode().isBlank()) {

            report.setReportCode(
                "NR-" + UUID.randomUUID()
                    .toString().substring(0, 8).toUpperCase());
        }

        return reportRepository.save(report);
    }

    public NeedReport updateReportStatus(Long id, String status) {
        NeedReport report = getReportById(id);
        report.setReportStatus(status);
        return reportRepository.save(report);
    }

    public List<ReportEvidence> getEvidence(Long reportId) {
        return evidenceRepository.findAll().stream()
                .filter(e -> e.getReportId().equals(reportId))
                .toList();
    }

    public ReportEvidence addEvidence(ReportEvidence evidence) {
        return evidenceRepository.save(evidence);
    }

    public List<ReportMatch> getMatches(Long reportId) {
        return matchRepository.findAll().stream()
                .filter(m -> m.getReportId().equals(reportId))
                .toList();
    }

    public ReportMatch createMatch(ReportMatch match) {
        return matchRepository.save(match);
    }

    public ReportMatch updateMatchStatus(Long id, String status, Long reviewerId) {

        ReportMatch match = matchRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException("Report match not found"));

        match.setReviewStatus(status);
        match.setReviewedBy(reviewerId);

        return matchRepository.save(match);
    }

    @Transactional
    public ReportVerification verifyReport(
            Long reportId,
            Long coordinatorId,
            String decision,
            String remarks) {

        NeedReport report = getReportById(reportId);

        ReportVerification verification = new ReportVerification();
        verification.setReportId(reportId);
        verification.setCoordinatorId(coordinatorId);
        verification.setDecision(decision);
        verification.setRemarks(remarks);

        if ("APPROVED".equalsIgnoreCase(decision)) {
            report.setReportStatus("VERIFIED");
        } else if ("REJECTED".equalsIgnoreCase(decision)) {
            report.setReportStatus("REJECTED");
        }

        reportRepository.save(report);

        return verificationRepository.save(verification);
    }

    public List<ReportVerification> getVerifications(Long reportId) {
        return verificationRepository.findAll().stream()
                .filter(v -> v.getReportId().equals(reportId))
                .toList();
    }
}
