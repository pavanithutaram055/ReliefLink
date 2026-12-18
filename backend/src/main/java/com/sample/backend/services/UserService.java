package com.sample.backend.services;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.backend.exception.BadRequestException;
import com.sample.backend.exception.ForbiddenException;
import com.sample.backend.exception.ResourceNotFoundException;
import com.sample.backend.models.CoordinatorProfile;
import com.sample.backend.models.PartnerOrganization;
import com.sample.backend.models.User;
import com.sample.backend.models.VerificationRecord;
import com.sample.backend.repository.CoordinatorProfileRepository;
import com.sample.backend.repository.PartnerOrganizationRepository;
import com.sample.backend.repository.UserRepository;
import com.sample.backend.repository.VerificationRecordRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final VerificationRecordRepository verificationRepository;
    private final PartnerOrganizationRepository partnerRepository;
    private final CoordinatorProfileRepository coordinatorRepository;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public UserService(
            UserRepository userRepository,
            VerificationRecordRepository verificationRepository,
            PartnerOrganizationRepository partnerRepository,
            CoordinatorProfileRepository coordinatorRepository,
            AuditService auditService,
            NotificationService notificationService) {
        this.userRepository = userRepository;
        this.verificationRepository = verificationRepository;
        this.partnerRepository = partnerRepository;
        this.coordinatorRepository = coordinatorRepository;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    public List<Map<String, Object>> getUsers(String role, String status) {
        return userRepository.findAll().stream()
                .filter(u -> role == null || role.isBlank() || u.getRole().name().equalsIgnoreCase(role))
                .filter(u -> status == null || status.isBlank() || u.getAccountStatus().name().equalsIgnoreCase(status))
                .map(ApiMappers::user)
                .toList();
    }

    public User getUserEntityById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
    }

    public Map<String, Object> getUserById(Long id, User actor) {
        if (actor.getRole() != User.Role.ADMIN && actor.getRole() != User.Role.COORDINATOR && !actor.getId().equals(id)) {
            throw new ForbiddenException("You can only view your own profile");
        }
        return ApiMappers.user(getUserEntityById(id));
    }

    @Transactional
    public Map<String, Object> updateUserProfile(Long id, String fullName, String phone, User actor) {
        if (actor.getRole() != User.Role.ADMIN && !actor.getId().equals(id)) {
            throw new ForbiddenException("You can only update your own profile");
        }
        User user = getUserEntityById(id);
        if (fullName != null && !fullName.isBlank()) {
            user.setFullName(fullName.trim());
        }
        if (phone != null) {
            user.setPhone(phone.trim());
        }
        User saved = userRepository.save(user);
        auditService.record(actor, "USER_PROFILE_UPDATED", "users#" + id, null, null, "Updated profile details");
        return ApiMappers.user(saved);
    }

    @Transactional
    public Map<String, Object> updateAccountStatus(
            Long targetUserId,
            String statusStr,
            String verificationType,
            String remarks,
            User admin) {

        User user = getUserEntityById(targetUserId);
        if (user.getRole() == User.Role.ADMIN) {
            throw new BadRequestException("Admin accounts cannot be modified through this endpoint");
        }
        if (statusStr == null || statusStr.isBlank()) {
            throw new BadRequestException("account_status is required");
        }

        User.AccountStatus newStatus;
        try {
            newStatus = User.AccountStatus.valueOf(statusStr.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid account status. Allowed: PENDING, VERIFIED, REJECTED, BLOCKED");
        }

        String oldStatus = user.getAccountStatus().name();
        user.setAccountStatus(newStatus);
        User savedUser = userRepository.save(user);

        // Keep partner organization verification status synchronized when an NGO user is verified/rejected
        if (user.getRole() == User.Role.NGO) {
            partnerRepository.findByUserId(user.getId()).ifPresent(org -> {
                org.setVerificationStatus(newStatus.name());
                partnerRepository.save(org);
            });
        }

        VerificationRecord record = new VerificationRecord();
        record.setUserId(targetUserId);
        record.setVerifiedBy(admin.getId());
        record.setVerificationType(verificationType != null && !verificationType.isBlank()
                ? verificationType : user.getRole().name() + "_VERIFICATION");
        record.setStatus(newStatus.name());
        record.setRemarks(remarks != null ? remarks : "Account status updated to " + newStatus.name());
        verificationRepository.save(record);

        auditService.record(admin, "ACCOUNT_" + newStatus.name(), "users#" + targetUserId,
                oldStatus, newStatus.name(), record.getRemarks());
        notificationService.notifyRoles(
                List.of(user.getRole().name()),
                "VERIFICATION_" + newStatus.name(),
                "Account Status Updated: " + newStatus.name(),
                "Administrator updated " + user.getFullName() + " account status to " + newStatus.name()
                        + (remarks != null && !remarks.isBlank() ? " — " + remarks : ""),
                admin,
                targetUserId,
                "USR-" + targetUserId,
                "/profile");

        return ApiMappers.user(savedUser);
    }

    public List<Map<String, Object>> getAllVerifications() {
        return verificationRepository.findAll().stream()
                .map(ApiMappers::verificationRecord)
                .toList();
    }

    public List<Map<String, Object>> getVerificationsByUser(Long userId, User actor) {
        if (actor.getRole() != User.Role.ADMIN && actor.getRole() != User.Role.COORDINATOR && !actor.getId().equals(userId)) {
            throw new ForbiddenException("Access denied to verification records");
        }
        return verificationRepository.findByUserId(userId).stream()
                .map(ApiMappers::verificationRecord)
                .toList();
    }

    public List<Map<String, Object>> getAllCoordinators() {
        return coordinatorRepository.findAll().stream()
                .map(c -> ApiMappers.coordinatorProfile(c, userRepository.findById(c.getUserId()).orElse(null)))
                .toList();
    }

    @Transactional
    public Map<String, Object> updateCoordinatorProfile(Long id, String assignedDistrict, User actor) {
        CoordinatorProfile profile = coordinatorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coordinator profile not found: " + id));
        if (actor.getRole() != User.Role.ADMIN && !profile.getUserId().equals(actor.getId())) {
            throw new ForbiddenException("You can only update your own coordinator profile");
        }
        if (assignedDistrict != null && !assignedDistrict.isBlank()) {
            profile.setAssignedDistrict(assignedDistrict.trim());
        }
        CoordinatorProfile saved = coordinatorRepository.save(profile);
        auditService.record(actor, "COORDINATOR_PROFILE_UPDATED", "coordinator_profiles#" + id,
                null, null, "Assigned district: " + saved.getAssignedDistrict());
        return ApiMappers.coordinatorProfile(saved, userRepository.findById(saved.getUserId()).orElse(null));
    }
}
