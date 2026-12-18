package com.sample.backend.controllers;

import com.sample.backend.models.NeedReport;
import com.sample.backend.models.ReportEvidence;
import com.sample.backend.models.ReportMatch;
import com.sample.backend.models.ReportVerification;

import com.sample.backend.repository.NeedReportRepository;
import com.sample.backend.repository.ReportEvidenceRepository;
import com.sample.backend.repository.ReportMatchRepository;
import com.sample.backend.repository.ReportVerificationRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class NeedReportController {

    private final NeedReportRepository reportRepository;
    private final ReportEvidenceRepository evidenceRepository;
    private final ReportMatchRepository matchRepository;
    private final ReportVerificationRepository verificationRepository;

    public NeedReportController(
            NeedReportRepository reportRepository,
            ReportEvidenceRepository evidenceRepository,
            ReportMatchRepository matchRepository,
            ReportVerificationRepository verificationRepository) {

        this.reportRepository = reportRepository;
        this.evidenceRepository = evidenceRepository;
        this.matchRepository = matchRepository;
        this.verificationRepository = verificationRepository;
    }

    @GetMapping
    public List<NeedReport> getAllReports() {
        return reportRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<NeedReport> getReport(@PathVariable Long id) {
        return reportRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public NeedReport createReport(@RequestBody NeedReport report) {
        return reportRepository.save(report);
    }

    @PutMapping("/{id}")
    public ResponseEntity<NeedReport> updateReport(
            @PathVariable Long id,
            @RequestBody NeedReport updated) {

        return reportRepository.findById(id).map(report -> {
            report.setDescription(updated.getDescription());
            report.setEstimatedFamilies(updated.getEstimatedFamilies());
            report.setAddress(updated.getAddress());
            report.setLatitude(updated.getLatitude());
            report.setLongitude(updated.getLongitude());
            report.setReportStatus(updated.getReportStatus());

            return ResponseEntity.ok(reportRepository.save(report));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{reportId}/evidence")
    public List<ReportEvidence> getEvidence(
            @PathVariable Long reportId) {
        return evidenceRepository.findByReportId(reportId);
    }

    @PostMapping("/{reportId}/evidence")
    public ReportEvidence addEvidence(
            @PathVariable Long reportId,
            @RequestBody ReportEvidence evidence) {

        evidence.setReportId(reportId);
        return evidenceRepository.save(evidence);
    }

    @GetMapping("/{reportId}/matches")
    public List<ReportMatch> getMatches(
            @PathVariable Long reportId) {
        return matchRepository.findByReportId(reportId);
    }

    @PostMapping("/{reportId}/matches")
    public ReportMatch addMatch(
            @PathVariable Long reportId,
            @RequestBody ReportMatch match) {

        match.setReportId(reportId);
        return matchRepository.save(match);
    }

    @GetMapping("/{reportId}/verifications")
    public List<ReportVerification> getVerifications(
            @PathVariable Long reportId) {
        return verificationRepository.findByReportId(reportId);
    }

    @PostMapping("/{reportId}/verifications")
    public ReportVerification verifyReport(
            @PathVariable Long reportId,
            @RequestBody ReportVerification verification) {

        verification.setReportId(reportId);
        return verificationRepository.save(verification);
    }
}
