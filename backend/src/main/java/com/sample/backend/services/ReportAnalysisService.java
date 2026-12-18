package com.sample.backend.services;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.sample.backend.document.ReportAnalysisDocument;
import com.sample.backend.models.NeedReport;
import com.sample.backend.models.ReportEvidence;
import com.sample.backend.models.ReportMatch;
import com.sample.backend.repository.ReportMatchRepository;
import com.sample.backend.repository.mongodb.ReportAnalysisMongoRepository;

@Service
public class ReportAnalysisService {

    private static final Set<String> STOP_WORDS = Set.of(
            "the", "and", "for", "with", "from", "that", "this", "are", "have", "need", "near", "families"
    );

    private final ReportAnalysisMongoRepository analysisRepository;
    private final ReportMatchRepository matchRepository;

    public ReportAnalysisService(
            ReportAnalysisMongoRepository analysisRepository,
            ReportMatchRepository matchRepository) {
        this.analysisRepository = analysisRepository;
        this.matchRepository = matchRepository;
    }

    public ReportAnalysisDocument analyzeReport(NeedReport report, List<ReportEvidence> evidences) {
        ReportAnalysisDocument doc = analysisRepository.findByReportId(report.getId())
                .orElseGet(ReportAnalysisDocument::new);

        doc.setReportId(report.getId());
        doc.setReportCode(report.getReportCode());
        doc.setExtractedKeywords(extractKeywords((report.getDescription() != null ? report.getDescription() : "")
                + " " + (report.getAddress() != null ? report.getAddress() : "")));
        doc.setLatitude(report.getLatitude() != null ? report.getLatitude().doubleValue() : null);
        doc.setLongitude(report.getLongitude() != null ? report.getLongitude().doubleValue() : null);

        List<String> shaList = new ArrayList<>();
        List<String> pHashList = new ArrayList<>();
        if (evidences != null) {
            for (ReportEvidence ev : evidences) {
                if (ev.getSha256Hash() != null && !ev.getSha256Hash().isBlank()) {
                    shaList.add(ev.getSha256Hash());
                }
                if (ev.getPerceptualHash() != null && !ev.getPerceptualHash().isBlank()) {
                    pHashList.add(ev.getPerceptualHash());
                }
            }
        }
        doc.setSha256Hashes(shaList);
        doc.setPerceptualHashes(pHashList);
        doc.setAnalyzedAt(Instant.now());

        double maxScore = 0.0;
        List<ReportAnalysisDocument> existing = analysisRepository.findAll();
        for (ReportAnalysisDocument other : existing) {
            if (other.getReportId() == null || other.getReportId().equals(report.getId())) {
                continue;
            }
            MatchResult result = computeSimilarity(doc, other);
            if (result.score() > maxScore) {
                maxScore = result.score();
            }
            if (result.score() >= 55.0
                    && !matchRepository.existsByReportIdAndMatchedReportId(report.getId(), other.getReportId())) {
                ReportMatch match = new ReportMatch();
                match.setReportId(report.getId());
                match.setMatchedReportId(other.getReportId());
                match.setSimilarityScore(BigDecimal.valueOf(result.score()).setScale(2, RoundingMode.HALF_UP));
                match.setMatchReason(result.reason());
                match.setReviewStatus("PENDING");
                matchRepository.save(match);
            }
        }

        doc.setMaxSimilarityScore(Math.round(maxScore * 100.0) / 100.0);
        doc.setAnalysisSummary(maxScore >= 55.0
                ? "Potential duplicate detected (max similarity " + doc.getMaxSimilarityScore() + "%)"
                : "No high-similarity duplicate detected");

        return analysisRepository.save(doc);
    }

    private record MatchResult(double score, String reason) {}

    private MatchResult computeSimilarity(ReportAnalysisDocument a, ReportAnalysisDocument b) {
        if (a.getSha256Hashes() != null && b.getSha256Hashes() != null) {
            for (String h : a.getSha256Hashes()) {
                if (b.getSha256Hashes().contains(h)) {
                    return new MatchResult(99.0, "Identical SHA-256 evidence image hash detected");
                }
            }
        }

        double score = 0.0;
        List<String> reasons = new ArrayList<>();

        if (a.getLatitude() != null && a.getLongitude() != null
                && b.getLatitude() != null && b.getLongitude() != null) {
            double km = haversineKm(a.getLatitude(), a.getLongitude(), b.getLatitude(), b.getLongitude());
            if (km <= 1.0) {
                score += 45.0;
                reasons.add(String.format("GPS proximity %.2f km", km));
            } else if (km <= 3.0) {
                score += 25.0;
                reasons.add(String.format("Nearby area %.2f km", km));
            }
        }

        Set<String> setA = new HashSet<>(a.getExtractedKeywords() != null ? a.getExtractedKeywords() : List.of());
        Set<String> setB = new HashSet<>(b.getExtractedKeywords() != null ? b.getExtractedKeywords() : List.of());
        if (!setA.isEmpty() && !setB.isEmpty()) {
            Set<String> intersection = new HashSet<>(setA);
            intersection.retainAll(setB);
            Set<String> union = new HashSet<>(setA);
            union.addAll(setB);
            double jaccard = (double) intersection.size() / union.size();
            if (jaccard > 0.2) {
                score += jaccard * 55.0;
                reasons.add(String.format("Keyword overlap %.0f%%", jaccard * 100));
            }
        }

        return new MatchResult(Math.min(98.0, score), String.join("; ", reasons));
    }

    private List<String> extractKeywords(String text) {
        return Arrays.stream(text.toLowerCase().replaceAll("[^a-z0-9\\s]", " ").split("\\s+"))
                .filter(w -> w.length() >= 3 && !STOP_WORDS.contains(w))
                .distinct()
                .limit(30)
                .toList();
    }

    private double haversineKm(double lat1, double lon1, double lat2, double lon2) {
        double r = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}
