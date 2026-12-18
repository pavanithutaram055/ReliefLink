package com.sample.backend.services;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.backend.document.PasswordResetTokenDocument;
import com.sample.backend.document.RevokedTokenDocument;
import com.sample.backend.exception.BadRequestException;
import com.sample.backend.exception.ConflictException;
import com.sample.backend.exception.ForbiddenException;
import com.sample.backend.exception.UnauthorizedException;
import com.sample.backend.models.CoordinatorProfile;
import com.sample.backend.models.PartnerOrganization;
import com.sample.backend.models.User;
import com.sample.backend.models.VolunteerProfile;
import com.sample.backend.repository.CoordinatorProfileRepository;
import com.sample.backend.repository.PartnerOrganizationRepository;
import com.sample.backend.repository.UserRepository;
import com.sample.backend.repository.VolunteerProfileRepository;
import com.sample.backend.repository.mongodb.PasswordResetTokenMongoRepository;
import com.sample.backend.repository.mongodb.RevokedTokenMongoRepository;
import com.sample.backend.security.JwtService;
import com.sample.backend.security.SecurityUtils;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final VolunteerProfileRepository volunteerRepository;
    private final CoordinatorProfileRepository coordinatorRepository;
    private final PartnerOrganizationRepository partnerRepository;
    private final PasswordResetTokenMongoRepository resetTokenRepository;
    private final RevokedTokenMongoRepository revokedTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public AuthService(
            UserRepository userRepository,
            VolunteerProfileRepository volunteerRepository,
            CoordinatorProfileRepository coordinatorRepository,
            PartnerOrganizationRepository partnerRepository,
            PasswordResetTokenMongoRepository resetTokenRepository,
            RevokedTokenMongoRepository revokedTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuditService auditService,
            NotificationService notificationService) {
        this.userRepository = userRepository;
        this.volunteerRepository = volunteerRepository;
        this.coordinatorRepository = coordinatorRepository;
        this.partnerRepository = partnerRepository;
        this.resetTokenRepository = resetTokenRepository;
        this.revokedTokenRepository = revokedTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    @Transactional
    public Map<String, Object> register(Map<String, Object> payload) {
        String fullName = str(payload, "full_name", "fullName");
        String email = str(payload, "email");
        String password = str(payload, "password");
        String phone = str(payload, "phone");
        String roleStr = str(payload, "role");

        if (fullName == null || fullName.isBlank()) {
            throw new BadRequestException("Full name is required");
        }
        if (email == null || email.isBlank() || !email.contains("@")) {
            throw new BadRequestException("Valid email is required");
        }
        if (password == null || password.length() < 8) {
            throw new BadRequestException("Password must be at least 8 characters");
        }
        if (roleStr == null || roleStr.isBlank()) {
            throw new BadRequestException("Role is required");
        }

        String normalizedEmail = email.trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("Email is already registered");
        }

        User.Role role;
        try {
            role = User.Role.valueOf(roleStr.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid role. Allowed: USER, VOLUNTEER, NGO, COORDINATOR");
        }

        if (role == User.Role.ADMIN) {
            throw new ForbiddenException("Public admin registration is not allowed");
        }

        User user = new User();
        user.setFullName(fullName.trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(password));
        user.setPhone(phone != null ? phone.trim() : null);
        user.setRole(role);
        // Never trust client-supplied account_status; always start as PENDING
        user.setAccountStatus(User.AccountStatus.PENDING);

        User saved = userRepository.save(user);

        Map<String, Object> profileMap = null;
        if (role == User.Role.VOLUNTEER) {
            VolunteerProfile vp = new VolunteerProfile();
            vp.setUserId(saved.getId());
            vp.setAvailability("UNAVAILABLE");
            vp.setSkills(str(payload, "skills"));
            vp.setVehicleType(str(payload, "vehicle_type", "vehicleType"));
            String cap = str(payload, "max_capacity", "maxCapacity");
            if (cap != null && !cap.isBlank()) {
                vp.setMaxCapacity(new BigDecimal(cap));
            }
            profileMap = ApiMappers.volunteerProfile(volunteerRepository.save(vp), saved);
        } else if (role == User.Role.COORDINATOR) {
            CoordinatorProfile cp = new CoordinatorProfile();
            cp.setUserId(saved.getId());
            cp.setAssignedDistrict(str(payload, "assigned_district", "assignedDistrict"));
            profileMap = ApiMappers.coordinatorProfile(coordinatorRepository.save(cp), saved);
        } else if (role == User.Role.NGO) {
            String orgName = str(payload, "organization_name", "organizationName");
            if (orgName == null || orgName.isBlank()) {
                orgName = saved.getFullName();
            }
            PartnerOrganization po = new PartnerOrganization();
            po.setUserId(saved.getId());
            po.setOrganizationName(orgName.trim());
            po.setRegistrationNumber(str(payload, "registration_number", "registrationNumber"));
            po.setAddress(str(payload, "address"));
            po.setVerificationStatus("PENDING");
            profileMap = ApiMappers.partnerOrganization(partnerRepository.save(po), saved);
        }

        auditService.record(saved, "USER_REGISTERED", "users#" + saved.getId(),
                null, "PENDING", "Registered as " + role.name());
        notificationService.notifyRoles(
                List.of("ADMIN"),
                "REGISTRATION_PENDING",
                "New " + role.name() + " Registration Pending",
                saved.getFullName() + " (" + saved.getEmail() + ") registered and awaits verification.",
                saved,
                saved.getId(),
                "USR-" + saved.getId(),
                "/admin/verifications");

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Registration submitted. Your account is pending administrator verification.");
        response.put("user", ApiMappers.user(saved));
        if (profileMap != null) {
            response.put("profile", profileMap);
        }
        return response;
    }

    public Map<String, Object> login(String email, String password) {
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            throw new BadRequestException("Email and password are required");
        }

        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new UnauthorizedException("Invalid email or password");
        }

        if (user.getAccountStatus() == User.AccountStatus.BLOCKED) {
            throw new ForbiddenException("Your account has been blocked. Contact platform administration.");
        }
        if (user.getAccountStatus() == User.AccountStatus.REJECTED) {
            throw new ForbiddenException("Your account verification was rejected.");
        }
        if (user.getAccountStatus() != User.AccountStatus.VERIFIED) {
            throw new ForbiddenException("Your account is pending verification. Current status: " + user.getAccountStatus());
        }

        String token = jwtService.generateToken(user.getEmail(), user.getId(), user.getRole().name());
        auditService.record(user, "USER_LOGIN", "users#" + user.getId(),
                user.getAccountStatus().name(), user.getAccountStatus().name(), "Authenticated successfully");

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("accessToken", token);
        response.put("tokenType", "Bearer");
        response.put("user", ApiMappers.user(user));
        response.put("profile", loadRoleProfile(user));
        return response;
    }

    public Map<String, Object> getCurrentUserProfile(User user) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("user", ApiMappers.user(user));
        response.put("profile", loadRoleProfile(user));
        return response;
    }

    public void logout(String bearerHeader, User user) {
        if (bearerHeader != null && bearerHeader.startsWith("Bearer ")) {
            String token = bearerHeader.substring(7).trim();
            if (!token.isEmpty()) {
                String hash = SecurityUtils.sha256Hex(token);
                if (!revokedTokenRepository.existsByTokenHash(hash)) {
                    RevokedTokenDocument doc = new RevokedTokenDocument();
                    doc.setTokenHash(hash);
                    try {
                        Date exp = jwtService.extractExpiration(token);
                        doc.setExpiresAt(exp != null ? exp.toInstant() : Instant.now().plus(24, ChronoUnit.HOURS));
                    } catch (Exception e) {
                        doc.setExpiresAt(Instant.now().plus(24, ChronoUnit.HOURS));
                    }
                    doc.setRevokedAt(Instant.now());
                    revokedTokenRepository.save(doc);
                }
            }
        }
        if (user != null) {
            auditService.record(user, "USER_LOGOUT", "users#" + user.getId(), null, null, "Session token revoked");
        }
    }

    public Map<String, Object> forgotPassword(String email) {
        if (email == null || email.isBlank() || !email.contains("@")) {
            throw new BadRequestException("Valid email address is required");
        }
        userRepository.findByEmail(email.trim().toLowerCase()).ifPresent(user -> {
            byte[] randomBytes = new byte[32];
            new SecureRandom().nextBytes(randomBytes);
            String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);

            PasswordResetTokenDocument doc = new PasswordResetTokenDocument();
            doc.setTokenHash(SecurityUtils.sha256Hex(rawToken));
            doc.setUserId(user.getId());
            doc.setEmail(user.getEmail());
            doc.setUsed(false);
            doc.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
            doc.setCreatedAt(Instant.now());
            resetTokenRepository.save(doc);

            auditService.record(user, "PASSWORD_RESET_REQUESTED", "users#" + user.getId(),
                    null, null, "Password reset token issued (30-minute TTL)");
        });

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("success", true);
        res.put("message", "If an account exists for that email, a time-limited password reset token has been generated.");
        return res;
    }

    @Transactional
    public Map<String, Object> resetPassword(String token, String newPassword) {
        if (token == null || token.isBlank()) {
            throw new BadRequestException("Reset token is required");
        }
        if (newPassword == null || newPassword.length() < 8) {
            throw new BadRequestException("New password must be at least 8 characters");
        }

        PasswordResetTokenDocument doc = resetTokenRepository.findByTokenHash(SecurityUtils.sha256Hex(token.trim()))
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token"));

        if (doc.isUsed() || doc.getExpiresAt() == null || doc.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Password reset token has expired or already been used");
        }

        User user = userRepository.findById(doc.getUserId())
                .orElseThrow(() -> new BadRequestException("Associated account not found"));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        doc.setUsed(true);
        resetTokenRepository.save(doc);

        auditService.record(user, "PASSWORD_RESET_COMPLETED", "users#" + user.getId(),
                null, null, "Password updated securely via reset token");

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("success", true);
        res.put("message", "Password has been reset successfully. You may now sign in.");
        return res;
    }

    public Map<String, Object> loadRoleProfile(User user) {
        return switch (user.getRole()) {
            case VOLUNTEER -> volunteerRepository.findByUserId(user.getId())
                    .map(v -> ApiMappers.volunteerProfile(v, user)).orElse(null);
            case COORDINATOR -> coordinatorRepository.findByUserId(user.getId())
                    .map(c -> ApiMappers.coordinatorProfile(c, user)).orElse(null);
            case NGO -> partnerRepository.findByUserId(user.getId())
                    .map(p -> ApiMappers.partnerOrganization(p, user)).orElse(null);
            default -> null;
        };
    }

    private String str(Map<String, Object> map, String... keys) {
        for (String k : keys) {
            Object v = map.get(k);
            if (v != null && !v.toString().isBlank()) {
                return v.toString();
            }
        }
        return null;
    }
}
