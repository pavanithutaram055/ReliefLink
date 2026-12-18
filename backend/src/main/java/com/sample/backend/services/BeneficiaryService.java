package com.sample.backend.services;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.backend.exception.BadRequestException;
import com.sample.backend.exception.ResourceNotFoundException;
import com.sample.backend.models.Beneficiary;
import com.sample.backend.models.BeneficiaryDistribution;
import com.sample.backend.models.User;
import com.sample.backend.repository.BeneficiaryDistributionRepository;
import com.sample.backend.repository.BeneficiaryRepository;

@Service
public class BeneficiaryService {

    private final BeneficiaryRepository beneficiaryRepository;
    private final BeneficiaryDistributionRepository distributionRepository;
    private final AuditService auditService;

    public BeneficiaryService(
            BeneficiaryRepository beneficiaryRepository,
            BeneficiaryDistributionRepository distributionRepository,
            AuditService auditService) {
        this.beneficiaryRepository = beneficiaryRepository;
        this.distributionRepository = distributionRepository;
        this.auditService = auditService;
    }

    public List<Map<String, Object>> getAllBeneficiaries(User viewer) {
        return beneficiaryRepository.findAll().stream()
                .map(b -> ApiMappers.beneficiary(b, viewer))
                .toList();
    }

    public Map<String, Object> getBeneficiaryById(Long id, User viewer) {
        Beneficiary b = beneficiaryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary not found: " + id));
        return ApiMappers.beneficiary(b, viewer);
    }

    @Transactional
    public Map<String, Object> createBeneficiary(Map<String, Object> body, User actor) {
        String name = str(body, "household_name", "householdName");
        if (name == null || name.isBlank()) {
            throw new BadRequestException("household_name is required");
        }
        Beneficiary b = new Beneficiary();
        String code = str(body, "beneficiary_code", "beneficiaryCode");
        b.setBeneficiaryCode(code != null ? code.trim() : "BEN-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        b.setHouseholdName(name.trim());
        Integer size = integer(body, "household_size", "householdSize");
        b.setHouseholdSize(size != null && size > 0 ? size : 1);
        b.setVillage(str(body, "village"));
        b.setContactNumber(str(body, "contact_number", "contactNumber"));

        Beneficiary saved = beneficiaryRepository.save(b);
        auditService.record(actor, "BENEFICIARY_CREATED", "beneficiaries#" + saved.getId(),
                null, null, "Registered household " + saved.getBeneficiaryCode());
        return ApiMappers.beneficiary(saved, actor);
    }

    @Transactional
    public Map<String, Object> updateBeneficiary(Long id, Map<String, Object> body, User actor) {
        Beneficiary b = beneficiaryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary not found: " + id));
        String name = str(body, "household_name", "householdName");
        if (name != null) b.setHouseholdName(name.trim());
        Integer size = integer(body, "household_size", "householdSize");
        if (size != null && size > 0) b.setHouseholdSize(size);
        String village = str(body, "village");
        if (village != null) b.setVillage(village.trim());
        String contact = str(body, "contact_number", "contactNumber");
        if (contact != null) b.setContactNumber(contact.trim());
        Beneficiary saved = beneficiaryRepository.save(b);
        auditService.record(actor, "BENEFICIARY_UPDATED", "beneficiaries#" + id, null, null, "Updated beneficiary details");
        return ApiMappers.beneficiary(saved, actor);
    }

    public List<Map<String, Object>> getDistributions(Long beneficiaryId) {
        List<BeneficiaryDistribution> list = beneficiaryId != null
                ? distributionRepository.findByBeneficiaryId(beneficiaryId)
                : distributionRepository.findAll();
        return list.stream().map(ApiMappers::beneficiaryDistribution).toList();
    }

    @Transactional
    public Map<String, Object> createDistribution(Map<String, Object> body, User actor) {
        Long beneficiaryId = lng(body, "beneficiary_id", "beneficiaryId");
        Long disasterEventId = lng(body, "disaster_event_id", "disasterEventId");
        if (beneficiaryId == null || disasterEventId == null) {
            throw new BadRequestException("beneficiary_id and disaster_event_id are required");
        }
        beneficiaryRepository.findById(beneficiaryId)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary not found: " + beneficiaryId));

        BeneficiaryDistribution d = new BeneficiaryDistribution();
        d.setBeneficiaryId(beneficiaryId);
        d.setDisasterEventId(disasterEventId);
        d.setAffectedAreaId(lng(body, "affected_area_id", "affectedAreaId"));
        d.setDispatchTaskId(lng(body, "dispatch_task_id", "dispatchTaskId"));
        d.setResourceType(str(body, "resource_type", "resourceType"));
        String qty = str(body, "quantity");
        if (qty != null) d.setQuantity(new BigDecimal(qty));
        d.setUnit(str(body, "unit"));
        d.setVerificationStatus("PENDING");
        d.setDeliveredAt(LocalDateTime.now());
        d.setRemarks(str(body, "remarks"));

        BeneficiaryDistribution saved = distributionRepository.save(d);
        auditService.record(actor, "DISTRIBUTION_RECORDED", "beneficiary_distributions#" + saved.getId(),
                null, "PENDING", "Recorded distribution for beneficiary#" + beneficiaryId);
        return ApiMappers.beneficiaryDistribution(saved);
    }

    @Transactional
    public Map<String, Object> verifyDistribution(Long id, String statusRaw, String remarks, User coordinator) {
        BeneficiaryDistribution d = distributionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary distribution not found: " + id));
        if (statusRaw == null || statusRaw.isBlank()) {
            throw new BadRequestException("verification_status is required");
        }
        String status = statusRaw.trim().toUpperCase();
        if (!Set.of("VERIFIED", "APPROVED", "REJECTED", "FLAGGED_DUPLICATE").contains(status)) {
            throw new BadRequestException("Invalid verification_status");
        }
        String oldStatus = d.getVerificationStatus();
        d.setVerificationStatus(status);
        d.setApprovedBy(coordinator.getId());
        if (remarks != null) d.setRemarks(remarks);

        BeneficiaryDistribution saved = distributionRepository.save(d);
        auditService.record(coordinator, "DISTRIBUTION_" + status, "beneficiary_distributions#" + id,
                oldStatus, status, remarks);
        return ApiMappers.beneficiaryDistribution(saved);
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
