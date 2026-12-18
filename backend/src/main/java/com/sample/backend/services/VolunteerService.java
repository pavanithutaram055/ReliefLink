package com.sample.backend.services;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.backend.exception.BadRequestException;
import com.sample.backend.exception.ForbiddenException;
import com.sample.backend.exception.ResourceNotFoundException;
import com.sample.backend.models.User;
import com.sample.backend.models.VolunteerProfile;
import com.sample.backend.repository.UserRepository;
import com.sample.backend.repository.VolunteerProfileRepository;

@Service
public class VolunteerService {

    private static final Set<String> ALLOWED_AVAILABILITY = Set.of("AVAILABLE", "ON_TASK", "UNAVAILABLE");

    private final VolunteerProfileRepository repository;
    private final UserRepository userRepository;
    private final AuditService auditService;

    public VolunteerService(
            VolunteerProfileRepository repository,
            UserRepository userRepository,
            AuditService auditService) {
        this.repository = repository;
        this.userRepository = userRepository;
        this.auditService = auditService;
    }

    public List<Map<String, Object>> getAllVolunteers() {
        return repository.findAll().stream()
                .map(v -> ApiMappers.volunteerProfile(v, userRepository.findById(v.getUserId()).orElse(null)))
                .toList();
    }

    public Map<String, Object> getVolunteerById(Long id) {
        VolunteerProfile v = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer profile not found: " + id));
        return ApiMappers.volunteerProfile(v, userRepository.findById(v.getUserId()).orElse(null));
    }

    @Transactional
    public Map<String, Object> updateVolunteer(Long id, Map<String, Object> body, User actor) {
        VolunteerProfile v = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer profile not found: " + id));
        if (actor.getRole() != User.Role.ADMIN && !v.getUserId().equals(actor.getId())) {
            throw new ForbiddenException("You can only update your own volunteer profile");
        }
        if (body.containsKey("skills")) {
            v.setSkills(body.get("skills") != null ? body.get("skills").toString() : null);
        }
        Object vt = body.get("vehicle_type") != null ? body.get("vehicle_type") : body.get("vehicleType");
        if (vt != null) {
            v.setVehicleType(vt.toString());
        }
        Object mc = body.get("max_capacity") != null ? body.get("max_capacity") : body.get("maxCapacity");
        if (mc != null && !mc.toString().isBlank()) {
            BigDecimal cap = new BigDecimal(mc.toString());
            if (cap.signum() < 0) {
                throw new BadRequestException("max_capacity cannot be negative");
            }
            v.setMaxCapacity(cap);
        }
        if (body.get("availability") != null) {
            String avail = body.get("availability").toString().trim().toUpperCase();
            if (!ALLOWED_AVAILABILITY.contains(avail)) {
                throw new BadRequestException("Invalid availability. Allowed: AVAILABLE, ON_TASK, UNAVAILABLE");
            }
            v.setAvailability(avail);
        }
        VolunteerProfile saved = repository.save(v);
        auditService.record(actor, "VOLUNTEER_PROFILE_UPDATED", "volunteer_profiles#" + id,
                null, saved.getAvailability(), "Updated volunteer capabilities/availability");
        return ApiMappers.volunteerProfile(saved, userRepository.findById(saved.getUserId()).orElse(null));
    }

    @Transactional
    public Map<String, Object> updateAvailability(Long id, String availability, User actor) {
        if (availability == null || availability.isBlank()) {
            throw new BadRequestException("availability is required");
        }
        String normalized = availability.trim().toUpperCase();
        if (!ALLOWED_AVAILABILITY.contains(normalized)) {
            throw new BadRequestException("Invalid availability. Allowed: AVAILABLE, ON_TASK, UNAVAILABLE");
        }
        VolunteerProfile v = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer profile not found: " + id));
        if (actor.getRole() != User.Role.ADMIN && !v.getUserId().equals(actor.getId())) {
            throw new ForbiddenException("You can only update your own availability");
        }
        String oldAvail = v.getAvailability();
        v.setAvailability(normalized);
        VolunteerProfile saved = repository.save(v);
        auditService.record(actor, "VOLUNTEER_AVAILABILITY_UPDATED", "volunteer_profiles#" + id,
                oldAvail, normalized, "Availability changed");
        return ApiMappers.volunteerProfile(saved, userRepository.findById(saved.getUserId()).orElse(null));
    }
}
