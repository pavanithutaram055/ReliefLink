package com.sample.backend.services;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.sample.backend.document.DiscrepancyDocument;
import com.sample.backend.document.ThreadMessageDocument;
import com.sample.backend.exception.BadRequestException;
import com.sample.backend.exception.ForbiddenException;
import com.sample.backend.exception.ResourceNotFoundException;
import com.sample.backend.models.NeedReport;
import com.sample.backend.models.ReportEvidence;
import com.sample.backend.models.ReportMatch;
import com.sample.backend.models.ReportVerification;
import com.sample.backend.models.User;
import com.sample.backend.repository.NeedReportRepository;
import com.sample.backend.repository.ReportEvidenceRepository;
import com.sample.backend.repository.ReportMatchRepository;
import com.sample.backend.repository.ReportVerificationRepository;
import com.sample.backend.repository.mongodb.DiscrepancyMongoRepository;
import com.sample.backend.repository.mongodb.ThreadMessageMongoRepository;

@Service
public class NeedReportService {

    private static final Set<String> VALID_DECISIONS = Set.of(
            "VERIFIED", "APPROVED", "REJECTED", "INFO_REQUESTED", "FLAGGED_DUPLICATE"
    );

    private static final Set<String> VALID_MATCH_STATUSES = Set.of(
            "PENDING", "UNDER_INVESTIGATION", "CONFIRMED_DUPLICATE", "DISMISSED"
    );

    private final NeedReportRepository reportRepository;
    private final ReportEvidenceRepository evidenceRepository;
    private final ReportMatchRepository matchRepository;
    private final ReportVerificationRepository verificationRepository;
    private final DiscrepancyMongoRepository discrepancyRepository;
    private final ThreadMessageMongoRepository threadRepository;
    private final FileStorageService fileStorageService;
    private final ReportAnalysisService analysisService;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public NeedReportService(
            NeedReportRepository reportRepository,
            ReportEvidenceRepository evidenceRepository,
            ReportMatchRepository matchRepository,
            ReportVerificationRepository verificationRepository,
            DiscrepancyMongoRepository discrepancyRepository,
            ThreadMessageMongoRepository threadRepository,
            FileStorageService fileStorageService,
            ReportAnalysisService analysisService,
            AuditService auditService,
            NotificationService notificationService) {
        this.reportRepository = reportRepository;
        this.evidenceRepository = evidenceRepository;
        this.matchRepository = matchRepository;
        this.verificationRepository = verificationRepository;
        this.discrepancyRepository = discrepancyRepository;
        this.threadRepository = threadRepository;
        this.fileStorageService = fileStorageService;
        this.analysisService = analysisService;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    public List<Map<String, Object>> getAllReports(String status, Long reporterId, User viewer) {
        return reportRepository.findAll().stream()
                .filter(r -> status == null || status.isBlank() || status.equalsIgnoreCase(r.getReportStatus()))
                .filter(r -> reporterId == null || reporterId.equals(r.getReporterId()))
                .map(r -> ApiMappers.needReport(r, viewer))
                .toList();
    }

    public Map<String, Object> getReportById(Long id, User viewer) {
        NeedReport report = reportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Need report not found: " + id));
        return ApiMappers.needReport(report, viewer);
    }

    @Transactional
    public Map<String, Object> createReport(Map<String, Object> body, User reporter) {
        String description = str(body, "description");
        String address = str(body, "address");
        if (description == null || description.isBlank()) {
            throw new BadRequestException("description is required");
        }
        if (address == null || address.isBlank()) {
            throw new BadRequestException("address is required");
        }

        NeedReport report = new NeedReport();
        report.setReportCode("RL-2026-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        // Always derive reporter from authenticated JWT user
        report.setReporterId(reporter.getId());
        report.setAffectedAreaId(lng(body, "affected_area_id", "affectedAreaId"));
        report.setDisasterEventId(lng(body, "disaster_event_id", "disasterEventId"));
        report.setDescription(description.trim());
        Integer families = integer(body, "estimated_families", "estimatedFamilies");
        if (families != null && families <= 0) {
            throw new BadRequestException("estimated_families must be positive");
        }
        report.setEstimatedFamilies(families != null ? families : 1);
        report.setAddress(address.trim());
        String lat = str(body, "latitude");
        String lngVal = str(body, "longitude");
        if (lat != null) report.setLatitude(new BigDecimal(lat));
        if (lngVal != null) report.setLongitude(new BigDecimal(lngVal));
        report.setReportStatus("AWAITING_VERIFICATION");

        NeedReport saved = reportRepository.save(report);

        // Run MongoDB analysis & automatic duplicate matching
        analysisService.analyzeReport(saved, List.of());

        // Seed initial conversation thread entry
        ThreadMessageDocument msg = new ThreadMessageDocument();
        msg.setThreadType("REPORT");
        msg.setReferenceId(saved.getId());
        msg.setReferenceCode(saved.getReportCode());
        msg.setSenderId(reporter.getId());
        msg.setSenderName(reporter.getFullName());
        msg.setSenderRole(reporter.getRole().name());
        msg.setMessageType("SUBMISSION");
        msg.setMessage("Submitted need report for " + saved.getEstimatedFamilies()
                + " families at " + saved.getAddress() + ". " + saved.getDescription());
        msg.setCreatedAt(Instant.now());
        threadRepository.save(msg);

        auditService.record(reporter, "NEED_REPORT_SUBMITTED", "need_reports#" + saved.getId(),
                null, saved.getReportStatus(), saved.getReportCode() + " at " + saved.getAddress());
        notificationService.notifyRoles(
                List.of("COORDINATOR", "ADMIN"),
                "NEW_REQUEST_SUBMITTED",
                "New Need Report — " + saved.getReportCode(),
                reporter.getFullName() + " reported " + saved.getEstimatedFamilies() + " affected families.",
                reporter,
                saved.getId(),
                saved.getReportCode(),
                "/requests/" + saved.getId());

        return ApiMappers.needReport(saved, reporter);
    }

    @Transactional
    public Map<String, Object> updateStatus(Long id, String status, User actor) {
        NeedReport report = reportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Need report not found: " + id));
        if (status == null || status.isBlank()) {
            throw new BadRequestException("report_status is required");
        }
        String oldStatus = report.getReportStatus();
        String nextStatus = status.trim().toUpperCase();
        report.setReportStatus(nextStatus);
        NeedReport saved = reportRepository.save(report);
        auditService.record(actor, "NEED_REPORT_STATUS_UPDATED", "need_reports#" + id,
                oldStatus, nextStatus, "Status changed to " + nextStatus);
        return ApiMappers.needReport(saved, actor);
    }

    @Transactional
    public Map<String, Object> clarifyReport(Long id, Map<String, Object> body, User actor) {
        NeedReport report = reportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Need report not found: " + id));
        if (actor.getRole() != User.Role.ADMIN && actor.getRole() != User.Role.COORDINATOR
                && !report.getReporterId().equals(actor.getId())) {
            throw new ForbiddenException("Only the reporter or coordinator can submit clarification");
        }
        String oldStatus = report.getReportStatus();
        String updatedDesc = str(body, "updatedDescription", "description");
        if (updatedDesc != null && !updatedDesc.isBlank()) report.setDescription(updatedDesc.trim());
        String updatedAddr = str(body, "updatedAddress", "address");
        if (updatedAddr != null && !updatedAddr.isBlank()) report.setAddress(updatedAddr.trim());
        Integer updatedFam = integer(body, "updatedFamilies", "estimated_families");
        if (updatedFam != null && updatedFam > 0) report.setEstimatedFamilies(updatedFam);
        report.setReportStatus("AWAITING_VERIFICATION");
        NeedReport saved = reportRepository.save(report);

        String replyMessage = str(body, "replyMessage", "message");
        if (replyMessage != null && !replyMessage.isBlank()) {
            ThreadMessageDocument msg = new ThreadMessageDocument();
            msg.setThreadType("REPORT");
            msg.setReferenceId(saved.getId());
            msg.setReferenceCode(saved.getReportCode());
            msg.setSenderId(actor.getId());
            msg.setSenderName(actor.getFullName());
            msg.setSenderRole(actor.getRole().name());
            msg.setMessageType("CLARIFICATION_REPLY");
            msg.setMessage(replyMessage.trim());
            msg.setCreatedAt(Instant.now());
            threadRepository.save(msg);
        }

        auditService.record(actor, "NEED_REPORT_CLARIFIED", "need_reports#" + id,
                oldStatus, "AWAITING_VERIFICATION", replyMessage);
        return ApiMappers.needReport(saved, actor);
    }

    public List<Map<String, Object>> getAllEvidence() {
        return evidenceRepository.findAll().stream().map(ApiMappers::reportEvidence).toList();
    }

    public List<Map<String, Object>> getEvidenceForReport(Long reportId) {
        return evidenceRepository.findByReportId(reportId).stream().map(ApiMappers::reportEvidence).toList();
    }

    @Transactional
    public Map<String, Object> uploadEvidence(Long reportId, MultipartFile file, Double lat, Double lngVal, User actor) {
        NeedReport report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Need report not found: " + reportId));

        FileStorageService.StoredFile stored = fileStorageService.storeFile(file, "evidence");

        ReportEvidence ev = new ReportEvidence();
        ev.setReportId(reportId);
        ev.setImagePath(stored.relativePath());
        ev.setSha256Hash(stored.sha256Hash());
        ev.setPerceptualHash(stored.perceptualHash());
        ev.setCaptureDate(LocalDateTime.now());
        ev.setGpsLatitude(lat != null ? BigDecimal.valueOf(lat) : report.getLatitude());
        ev.setGpsLongitude(lngVal != null ? BigDecimal.valueOf(lngVal) : report.getLongitude());
        ev.setVerificationStatus("PENDING");

        ReportEvidence saved = evidenceRepository.save(ev);

        // Re-run MongoDB duplicate detection with new SHA-256 + pHash
        List<ReportEvidence> allForReport = evidenceRepository.findByReportId(reportId);
        analysisService.analyzeReport(report, allForReport);

        auditService.record(actor, "REPORT_EVIDENCE_UPLOADED", "report_evidence#" + saved.getId(),
                null, "PENDING", "Uploaded evidence for " + report.getReportCode() + " (SHA-256: " + stored.sha256Hash().substring(0, 12) + "...)");
        return ApiMappers.reportEvidence(saved);
    }

    public List<Map<String, Object>> getAllVerifications() {
        return verificationRepository.findAll().stream().map(ApiMappers::reportVerification).toList();
    }

    public List<Map<String, Object>> getVerificationsForReport(Long reportId) {
        return verificationRepository.findByReportId(reportId).stream().map(ApiMappers::reportVerification).toList();
    }

    @Transactional
    public Map<String, Object> verifyReport(Long reportId, String decisionRaw, String remarks, User coordinator) {
        NeedReport report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Need report not found: " + reportId));
        if (decisionRaw == null || decisionRaw.isBlank()) {
            throw new BadRequestException("decision is required");
        }
        String decision = decisionRaw.trim().toUpperCase();
        if (!VALID_DECISIONS.contains(decision)) {
            throw new BadRequestException("Invalid decision. Allowed: VERIFIED, APPROVED, REJECTED, INFO_REQUESTED, FLAGGED_DUPLICATE");
        }

        String oldStatus = report.getReportStatus();
        report.setReportStatus(decision);
        reportRepository.save(report);

        if (!"INFO_REQUESTED".equals(decision)) {
            List<ReportEvidence> evList = evidenceRepository.findByReportId(reportId);
            for (ReportEvidence ev : evList) {
                ev.setVerificationStatus(("VERIFIED".equals(decision) || "APPROVED".equals(decision)) ? "VERIFIED" : "FLAGGED");
            }
            evidenceRepository.saveAll(evList);
        }

        ReportVerification rv = new ReportVerification();
        rv.setReportId(reportId);
        rv.setCoordinatorId(coordinator.getId());
        rv.setDecision(decision);
        rv.setRemarks(remarks);
        ReportVerification saved = verificationRepository.save(rv);

        ThreadMessageDocument msg = new ThreadMessageDocument();
        msg.setThreadType("REPORT");
        msg.setReferenceId(reportId);
        msg.setReferenceCode(report.getReportCode());
        msg.setSenderId(coordinator.getId());
        msg.setSenderName(coordinator.getFullName());
        msg.setSenderRole(coordinator.getRole().name());
        msg.setMessageType("INFO_REQUESTED".equals(decision) ? "CLARIFICATION_REQUEST" : decision);
        msg.setMessage(remarks != null && !remarks.isBlank() ? remarks : "Decision: " + decision);
        msg.setCreatedAt(Instant.now());
        threadRepository.save(msg);

        auditService.record(coordinator, "REPORT_" + decision, "need_reports#" + reportId,
                oldStatus, decision, remarks);
        notificationService.notifyRoles(
                List.of("USER", "VOLUNTEER", "ADMIN"),
                "REPORT_" + decision,
                "Report " + report.getReportCode() + " — " + decision,
                coordinator.getFullName() + " marked " + report.getReportCode() + " as " + decision
                        + (remarks != null && !remarks.isBlank() ? ": " + remarks : ""),
                coordinator,
                reportId,
                report.getReportCode(),
                "/requests/" + reportId);

        return ApiMappers.reportVerification(saved);
    }

    public List<Map<String, Object>> getMatches(String reviewStatus) {
        List<ReportMatch> list = (reviewStatus != null && !reviewStatus.isBlank())
                ? matchRepository.findByReviewStatus(reviewStatus.trim().toUpperCase())
                : matchRepository.findAll();
        return list.stream().map(ApiMappers::reportMatch).toList();
    }

    @Transactional
    public Map<String, Object> reviewMatch(Long matchId, String reviewStatusRaw, String remarks, User reviewer) {
        ReportMatch match = matchRepository.findById(matchId)
                .orElseThrow(() -> new ResourceNotFoundException("Report match not found: " + matchId));
        if (reviewStatusRaw == null || reviewStatusRaw.isBlank()) {
            throw new BadRequestException("review_status is required");
        }
        String reviewStatus = reviewStatusRaw.trim().toUpperCase();
        if (!VALID_MATCH_STATUSES.contains(reviewStatus)) {
            throw new BadRequestException("Invalid review_status. Allowed: PENDING, UNDER_INVESTIGATION, CONFIRMED_DUPLICATE, DISMISSED");
        }
        String oldStatus = match.getReviewStatus();
        match.setReviewStatus(reviewStatus);
        match.setReviewedBy(reviewer.getId());
        if (remarks != null && !remarks.isBlank()) {
            match.setMatchReason((match.getMatchReason() != null ? match.getMatchReason() + " | " : "") + "Review: " + remarks.trim());
        }
        ReportMatch saved = matchRepository.save(match);

        if ("CONFIRMED_DUPLICATE".equals(reviewStatus)) {
            reportRepository.findById(match.getReportId()).ifPresent(rep -> {
                rep.setReportStatus("REJECTED");
                reportRepository.save(rep);
            });
        }

        auditService.record(reviewer, "DUPLICATE_" + reviewStatus, "report_matches#" + matchId,
                oldStatus, reviewStatus, remarks);
        return ApiMappers.reportMatch(saved);
    }

    public List<Map<String, Object>> getDiscrepancies() {
        return discrepancyRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::discrepancyToMap)
                .toList();
    }

    public Map<String, Object> reportDiscrepancy(Map<String, Object> body, User reporter) {
        String description = str(body, "description");
        if (description == null || description.isBlank()) {
            throw new BadRequestException("description is required");
        }
        DiscrepancyDocument doc = new DiscrepancyDocument();
        doc.setReportCode(str(body, "report_code", "reportCode"));
        doc.setCategory(str(body, "category"));
        doc.setSeverity(str(body, "severity"));
        doc.setDescription(description.trim());
        doc.setReportedById(reporter.getId());
        doc.setReportedByName(reporter.getFullName());
        doc.setReportedByRole(reporter.getRole().name());
        doc.setStatus("OPEN");
        doc.setCreatedAt(Instant.now());

        DiscrepancyDocument saved = discrepancyRepository.save(doc);
        auditService.record(reporter, "DISCREPANCY_REPORTED", "discrepancies#" + saved.getId(),
                null, "OPEN", saved.getReportCode() + ": " + saved.getCategory());
        notificationService.notifyRoles(
                List.of("COORDINATOR", "ADMIN"),
                "DISCREPANCY_REPORTED",
                "Discrepancy Flagged — " + (saved.getReportCode() != null ? saved.getReportCode() : "General"),
                reporter.getFullName() + ": " + saved.getDescription(),
                reporter,
                null,
                saved.getReportCode(),
                "/coordinator/discrepancies");
        return discrepancyToMap(saved);
    }

    private Map<String, Object> discrepancyToMap(DiscrepancyDocument d) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", d.getId());
        m.put("report_code", d.getReportCode());
        m.put("category", d.getCategory());
        m.put("severity", d.getSeverity());
        m.put("description", d.getDescription());
        m.put("reported_by", d.getReportedByName());
        m.put("reported_by_role", d.getReportedByRole());
        m.put("status", d.getStatus());
        m.put("created_at", d.getCreatedAt() != null ? d.getCreatedAt().toString() : null);
        return m;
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

    private Integer integer(Map<String, Object> map, String... keys) {
        String s = str(map, keys);
        return s != null ? Integer.valueOf(s) : null;
    }
}
