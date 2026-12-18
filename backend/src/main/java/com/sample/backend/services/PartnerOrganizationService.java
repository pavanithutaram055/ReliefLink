package com.sample.backend.services;

import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.sample.backend.exception.BadRequestException;
import com.sample.backend.exception.ConflictException;
import com.sample.backend.exception.ForbiddenException;
import com.sample.backend.exception.ResourceNotFoundException;
import com.sample.backend.models.PartnerOrganization;
import com.sample.backend.models.User;
import com.sample.backend.models.VerificationRecord;
import com.sample.backend.repository.PartnerOrganizationRepository;
import com.sample.backend.repository.UserRepository;
import com.sample.backend.repository.VerificationRecordRepository;

@Service
public class PartnerOrganizationService {

    private static final Set<String> ALLOWED_STATUSES = Set.of("PENDING", "VERIFIED", "REJECTED");

    private final PartnerOrganizationRepository partnerRepository;
    private final UserRepository userRepository;
    private final VerificationRecordRepository verificationRepository;
    private final FileStorageService fileStorageService;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public PartnerOrganizationService(
            PartnerOrganizationRepository partnerRepository,
            UserRepository userRepository,
            VerificationRecordRepository verificationRepository,
            FileStorageService fileStorageService,
            AuditService auditService,
            NotificationService notificationService) {
        this.partnerRepository = partnerRepository;
        this.userRepository = userRepository;
        this.verificationRepository = verificationRepository;
        this.fileStorageService = fileStorageService;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    public List<Map<String, Object>> getAllOrganizations(String verificationStatus) {
        List<PartnerOrganization> orgs = (verificationStatus != null && !verificationStatus.isBlank())
                ? partnerRepository.findByVerificationStatus(verificationStatus.trim().toUpperCase())
                : partnerRepository.findAll();

        return orgs.stream()
                .map(p -> ApiMappers.partnerOrganization(p, userRepository.findById(p.getUserId()).orElse(null)))
                .toList();
    }

    public Map<String, Object> getById(Long id) {
        PartnerOrganization org = partnerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Partner organization not found: " + id));
        return ApiMappers.partnerOrganization(org, userRepository.findById(org.getUserId()).orElse(null));
    }

    @Transactional
    public Map<String, Object> registerPartner(Map<String, Object> body, User actor) {
        Long ownerUserId = actor.getId();
        if (actor.getRole() == User.Role.ADMIN && body.get("user_id") != null) {
            ownerUserId = Long.valueOf(body.get("user_id").toString());
        } else if (actor.getRole() != User.Role.NGO && actor.getRole() != User.Role.ADMIN) {
            throw new ForbiddenException("Only NGO or ADMIN accounts can register a partner organization");
        }

        Long finalOwnerUserId = ownerUserId;
        User owner = userRepository.findById(finalOwnerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + finalOwnerUserId));

        if (partnerRepository.findByUserId(ownerUserId).isPresent()) {
            throw new ConflictException("A partner organization is already registered for this user");
        }

        String name = str(body, "organization_name", "organizationName", "ngo_name", "ngoName");
        if (name == null || name.isBlank()) {
            throw new BadRequestException("organization_name is required");
        }

        PartnerOrganization org = new PartnerOrganization();
        org.setUserId(ownerUserId);
        org.setOrganizationName(name.trim());
        org.setRegistrationNumber(str(body, "registration_number", "registrationNumber"));
        org.setAddress(str(body, "address"));
        // Never trust client-supplied verification status
        org.setVerificationStatus("PENDING");

        PartnerOrganization saved = partnerRepository.save(org);
        auditService.record(actor, "PARTNER_REGISTERED", "partner_organizations#" + saved.getId(),
                null, "PENDING", "Registered partner organization: " + saved.getOrganizationName());
        notificationService.notifyRoles(
                List.of("ADMIN"),
                "PARTNER_PENDING",
                "Partner Verification Pending: " + saved.getOrganizationName(),
                "New partner organization awaits administrator review.",
                actor,
                saved.getId(),
                "ORG-" + saved.getId(),
                "/admin/verifications");

        return ApiMappers.partnerOrganization(saved, owner);
    }

    @Transactional
    public Map<String, Object> updatePartner(Long id, Map<String, Object> body, User actor) {
        PartnerOrganization org = partnerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Partner organization not found: " + id));
        if (actor.getRole() != User.Role.ADMIN && !org.getUserId().equals(actor.getId())) {
            throw new ForbiddenException("You can only update your own partner organization");
        }
        String name = str(body, "organization_name", "organizationName");
        if (name != null && !name.isBlank()) {
            org.setOrganizationName(name.trim());
        }
        String reg = str(body, "registration_number", "registrationNumber");
        if (reg != null) {
            org.setRegistrationNumber(reg.trim());
        }
        String address = str(body, "address");
        if (address != null) {
            org.setAddress(address.trim());
        }
        PartnerOrganization saved = partnerRepository.save(org);
        auditService.record(actor, "PARTNER_UPDATED", "partner_organizations#" + id,
                null, null, "Updated partner profile");
        return ApiMappers.partnerOrganization(saved, userRepository.findById(saved.getUserId()).orElse(null));
    }

    @Transactional
    public Map<String, Object> verifyPartner(Long id, String statusStr, String remarks, User admin) {
        PartnerOrganization org = partnerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Partner organization not found: " + id));
        if (statusStr == null || statusStr.isBlank()) {
            throw new BadRequestException("verification_status is required");
        }
        String normalized = statusStr.trim().toUpperCase();
        if (!ALLOWED_STATUSES.contains(normalized)) {
            throw new BadRequestException("Invalid verification_status. Allowed: PENDING, VERIFIED, REJECTED");
        }
        String oldStatus = org.getVerificationStatus();
        org.setVerificationStatus(normalized);
        PartnerOrganization saved = partnerRepository.save(org);

        User owner = userRepository.findById(org.getUserId()).orElse(null);
        if (owner != null) {
            owner.setAccountStatus(User.AccountStatus.valueOf(normalized));
            userRepository.save(owner);
        }

        VerificationRecord record = new VerificationRecord();
        record.setUserId(org.getUserId());
        record.setVerifiedBy(admin.getId());
        record.setVerificationType("PARTNER_ORGANIZATION");
        record.setStatus(normalized);
        record.setRemarks(remarks != null ? remarks : "Partner organization " + normalized);
        verificationRepository.save(record);

        auditService.record(admin, "PARTNER_" + normalized, "partner_organizations#" + id,
                oldStatus, normalized, record.getRemarks());
        notificationService.notifyRoles(
                List.of("NGO", "COORDINATOR"),
                "PARTNER_" + normalized,
                "Partner " + saved.getOrganizationName() + " — " + normalized,
                "Administrator marked " + saved.getOrganizationName() + " as " + normalized + ".",
                admin,
                id,
                "ORG-" + id,
                "/ngo/profile");

        return ApiMappers.partnerOrganization(saved, owner);
    }

    public Map<String, Object> uploadDocument(Long id, MultipartFile file, User actor) {
        PartnerOrganization org = partnerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Partner organization not found: " + id));
        if (actor.getRole() != User.Role.ADMIN && !org.getUserId().equals(actor.getId())) {
            throw new ForbiddenException("You can only upload documents for your own organization");
        }
        FileStorageService.StoredFile stored = fileStorageService.storeFile(file, "partners");
        auditService.record(actor, "PARTNER_DOCUMENT_UPLOADED", "partner_organizations#" + id,
                null, null, "Uploaded verification document: " + stored.relativePath());
        return Map.of(
                "organization_id", id,
                "document_path", stored.relativePath(),
                "sha256_hash", stored.sha256Hash());
    }

    private String str(Map<String, Object> map, String... keys) {
        for (String k : keys) {
            Object v = map.get(k);
            if (v != null && !v.toString().isBlank()) return v.toString();
        }
        return null;
    }
}
