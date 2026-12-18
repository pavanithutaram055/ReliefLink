package com.sample.backend.services;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Service;

import com.sample.backend.models.AidNeed;
import com.sample.backend.models.DispatchTask;
import com.sample.backend.models.NeedReport;
import com.sample.backend.models.PartnerOrganization;
import com.sample.backend.models.ResourceOffer;
import com.sample.backend.repository.AffectedAreaRepository;
import com.sample.backend.repository.AidNeedRepository;
import com.sample.backend.repository.AllocationRepository;
import com.sample.backend.repository.DisasterEventRepository;
import com.sample.backend.repository.DispatchTaskRepository;
import com.sample.backend.repository.NeedReportRepository;
import com.sample.backend.repository.PartnerOrganizationRepository;
import com.sample.backend.repository.ResourceOfferRepository;
import com.sample.backend.repository.UserRepository;

@Service
public class ReportService {

    private final NeedReportRepository needReportRepository;
    private final AidNeedRepository aidNeedRepository;
    private final ResourceOfferRepository offerRepository;
    private final AllocationRepository allocationRepository;
    private final DispatchTaskRepository dispatchTaskRepository;
    private final PartnerOrganizationRepository partnerRepository;
    private final AffectedAreaRepository areaRepository;
    private final DisasterEventRepository disasterRepository;
    private final UserRepository userRepository;
    private final MongoTemplate mongoTemplate;

    public ReportService(
            NeedReportRepository needReportRepository,
            AidNeedRepository aidNeedRepository,
            ResourceOfferRepository offerRepository,
            AllocationRepository allocationRepository,
            DispatchTaskRepository dispatchTaskRepository,
            PartnerOrganizationRepository partnerRepository,
            AffectedAreaRepository areaRepository,
            DisasterEventRepository disasterRepository,
            UserRepository userRepository,
            MongoTemplate mongoTemplate) {
        this.needReportRepository = needReportRepository;
        this.aidNeedRepository = aidNeedRepository;
        this.offerRepository = offerRepository;
        this.allocationRepository = allocationRepository;
        this.dispatchTaskRepository = dispatchTaskRepository;
        this.partnerRepository = partnerRepository;
        this.areaRepository = areaRepository;
        this.disasterRepository = disasterRepository;
        this.userRepository = userRepository;
        this.mongoTemplate = mongoTemplate;
    }

    /**
     * Workflow E: Real database fulfilment & operational report.
     */
    public Map<String, Object> getFulfilmentReport() {
        List<NeedReport> reports = needReportRepository.findAll();
        List<AidNeed> aidNeeds = aidNeedRepository.findAll();
        List<ResourceOffer> offers = offerRepository.findAll();
        List<DispatchTask> tasks = dispatchTaskRepository.findAll();
        List<PartnerOrganization> partners = partnerRepository.findAll();

        long totalSubmittedNeedReports = reports.size();
        long approvedNeedReports = reports.stream()
                .filter(r -> "APPROVED".equalsIgnoreCase(r.getReportStatus())).count();
        long verifiedNeedReports = reports.stream()
                .filter(r -> Set.of("VERIFIED", "APPROVED", "ONGOING", "COMPLETED")
                        .contains(r.getReportStatus() != null ? r.getReportStatus().toUpperCase() : "")).count();

        long totalAidNeeds = aidNeeds.size();
        long openNeeds = aidNeeds.stream()
                .filter(n -> Set.of("OPEN", "ALLOCATED", "PARTIALLY_ALLOCATED")
                        .contains(n.getStatus() != null ? n.getStatus().toUpperCase() : "OPEN")).count();
        long partiallyFulfilledNeeds = aidNeeds.stream()
                .filter(n -> "PARTIALLY_FULFILLED".equalsIgnoreCase(n.getStatus())).count();
        long fulfilledNeeds = aidNeeds.stream()
                .filter(n -> "FULFILLED".equalsIgnoreCase(n.getStatus())).count();

        Set<Long> verifiedPartnerIds = partners.stream()
                .filter(p -> "VERIFIED".equalsIgnoreCase(p.getVerificationStatus()))
                .map(PartnerOrganization::getId)
                .collect(java.util.stream.Collectors.toSet());

        BigDecimal totalResourceSupply = offers.stream()
                .filter(o -> verifiedPartnerIds.contains(o.getNgoId()))
                .map(o -> o.getTotalQuantity() != null ? o.getTotalQuantity() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal availableResources = offers.stream()
                .filter(o -> verifiedPartnerIds.contains(o.getNgoId()))
                .map(o -> {
                    BigDecimal tot = o.getTotalQuantity() != null ? o.getTotalQuantity() : BigDecimal.ZERO;
                    BigDecimal res = o.getReservedQuantity() != null ? o.getReservedQuantity() : BigDecimal.ZERO;
                    return tot.subtract(res).max(BigDecimal.ZERO);
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal allocatedResources = allocationRepository.sumAllConfirmedQuantity();
        if (allocatedResources == null) allocatedResources = BigDecimal.ZERO;

        long completedDeliveries = tasks.stream()
                .filter(t -> Set.of("DELIVERED", "VERIFIED")
                        .contains(t.getTaskStatus() != null ? t.getTaskStatus().toUpperCase() : "")).count();
        long pendingDeliveries = tasks.size() - completedDeliveries;

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("generated_at", Instant.now().toString());
        report.put("total_submitted_needs", totalSubmittedNeedReports + totalAidNeeds);
        report.put("total_need_reports", totalSubmittedNeedReports);
        report.put("total_aid_needs", totalAidNeeds);
        report.put("approved_needs", approvedNeedReports);
        report.put("verified_needs", verifiedNeedReports);
        report.put("open_needs", openNeeds);
        report.put("partially_fulfilled_needs", partiallyFulfilledNeeds);
        report.put("fulfilled_needs", fulfilledNeeds);
        report.put("total_resource_supply", totalResourceSupply);
        report.put("available_resources", availableResources);
        report.put("allocated_resources", allocatedResources);
        report.put("pending_deliveries", pendingDeliveries);
        report.put("completed_deliveries", completedDeliveries);
        report.put("total_deliveries", tasks.size());
        report.put("verified_partners", verifiedPartnerIds.size());
        report.put("total_partners", partners.size());
        return report;
    }

    /**
     * Public Landing Page summary — strictly non-PII aggregate data only.
     */
    public Map<String, Object> getPublicOverview() {
        List<Map<String, Object>> areas = areaRepository.findAll().stream()
                .map(ApiMappers::affectedArea)
                .toList();
        List<Map<String, Object>> verifiedPartners = partnerRepository.findByVerificationStatus("VERIFIED").stream()
                .map(p -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", p.getId());
                    m.put("organization_name", p.getOrganizationName());
                    m.put("registration_number", p.getRegistrationNumber());
                    m.put("address", p.getAddress());
                    m.put("verification_status", p.getVerificationStatus());
                    return m;
                })
                .toList();

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("active_need_reports_count", needReportRepository.count());
        out.put("monitored_areas_count", areas.size());
        out.put("verified_partners_count", verifiedPartners.size());
        out.put("active_disasters_count", disasterRepository.count());
        out.put("affected_areas", areas);
        out.put("verified_partners", verifiedPartners);
        return out;
    }

    public Map<String, Object> getHealthStatus() {
        Map<String, Object> health = new LinkedHashMap<>();
        boolean mysqlUp = false;
        boolean mongoUp = false;
        try {
            userRepository.count();
            mysqlUp = true;
        } catch (Exception ignored) {
            mysqlUp = false;
        }
        try {
            Document ping = mongoTemplate.executeCommand("{ ping: 1 }");
            mongoUp = ping != null && ((Number) ping.get("ok")).doubleValue() == 1.0;
        } catch (Exception ignored) {
            mongoUp = false;
        }
        health.put("status", (mysqlUp && mongoUp) ? "UP" : "DEGRADED");
        health.put("mysql", mysqlUp ? "UP" : "DOWN");
        health.put("mongodb", mongoUp ? "UP" : "DOWN");
        health.put("timestamp", Instant.now().toString());
        return health;
    }
}
