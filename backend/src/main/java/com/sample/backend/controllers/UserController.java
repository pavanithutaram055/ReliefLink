package com.sample.backend.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.sample.backend.exception.BadRequestException;
import com.sample.backend.models.User;
import com.sample.backend.security.SecurityUtils;
import com.sample.backend.services.UserService;

@RestController
@RequestMapping("/api")
public class UserController {

    private final UserService userService;
    private final SecurityUtils securityUtils;

    public UserController(UserService userService, SecurityUtils securityUtils) {
        this.userService = userService;
        this.securityUtils = securityUtils;
    }

    @GetMapping("/users")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public List<Map<String, Object>> getAllUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status) {
        return userService.getUsers(role, status);
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id, securityUtils.getCurrentUser()));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> updateUser(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String fullName = str(body, "full_name", "fullName");
        String phone = str(body, "phone");
        return ResponseEntity.ok(userService.updateUserProfile(id, fullName, phone, securityUtils.getCurrentUser()));
    }

    @PatchMapping("/users/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> updateAccountStatus(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String status = str(body, "account_status", "accountStatus", "status");
        String remarks = str(body, "remarks");
        String type = str(body, "verification_type", "verificationType");
        return ResponseEntity.ok(userService.updateAccountStatus(id, status, type, remarks, securityUtils.getCurrentUser()));
    }

    @GetMapping("/verifications")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public List<Map<String, Object>> getAllVerifications() {
        return userService.getAllVerifications();
    }

    @GetMapping("/verifications/user/{userId}")
    public List<Map<String, Object>> getVerificationsByUser(@PathVariable Long userId) {
        return userService.getVerificationsByUser(userId, securityUtils.getCurrentUser());
    }

    @PostMapping("/verifications")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> submitVerification(@RequestBody Map<String, Object> body) {
        Object uidObj = body.get("user_id") != null ? body.get("user_id") : body.get("userId");
        if (uidObj == null) {
            throw new BadRequestException("user_id is required");
        }
        Long userId = Long.valueOf(uidObj.toString());
        String status = str(body, "status", "account_status");
        String type = str(body, "verification_type", "verificationType");
        String remarks = str(body, "remarks");
        Map<String, Object> updated = userService.updateAccountStatus(
                userId, status, type, remarks, securityUtils.getCurrentUser());
        return ResponseEntity.status(HttpStatus.CREATED).body(updated);
    }

    @GetMapping("/coordinators")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public List<Map<String, Object>> getCoordinators() {
        return userService.getAllCoordinators();
    }

    @PutMapping("/coordinators/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','COORDINATOR')")
    public ResponseEntity<Map<String, Object>> updateCoordinator(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String district = str(body, "assigned_district", "assignedDistrict");
        return ResponseEntity.ok(userService.updateCoordinatorProfile(id, district, securityUtils.getCurrentUser()));
    }

    private String str(Map<String, Object> map, String... keys) {
        for (String k : keys) {
            Object v = map.get(k);
            if (v != null && !v.toString().isBlank()) return v.toString();
        }
        return null;
    }
}
