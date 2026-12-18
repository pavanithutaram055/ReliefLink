package com.sample.backend.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.sample.backend.security.SecurityUtils;
import com.sample.backend.services.AuditService;
import com.sample.backend.services.NotificationService;

@RestController
@RequestMapping("/api")
public class NotificationController {

    private final NotificationService notificationService;
    private final AuditService auditService;
    private final SecurityUtils securityUtils;

    public NotificationController(
            NotificationService notificationService,
            AuditService auditService,
            SecurityUtils securityUtils) {
        this.notificationService = notificationService;
        this.auditService = auditService;
        this.securityUtils = securityUtils;
    }

    @GetMapping("/notifications")
    public List<Map<String, Object>> getMyNotifications() {
        return notificationService.getNotificationsForUser(securityUtils.getCurrentUser());
    }

    @PatchMapping("/notifications/{id}/read")
    public ResponseEntity<Map<String, Object>> markRead(@PathVariable String id) {
        return ResponseEntity.ok(notificationService.markAsRead(id, securityUtils.getCurrentUser()));
    }

    @PatchMapping("/notifications/read-all")
    public ResponseEntity<Map<String, Object>> markAllRead() {
        notificationService.markAllAsRead(securityUtils.getCurrentUser());
        return ResponseEntity.ok(Map.of("success", true));
    }

    /**
     * Read-only audit log access for ADMIN.
     * Intentionally exposes NO PUT/PATCH/DELETE endpoints to protect audit history from tampering.
     */
    @GetMapping("/audit-events")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Map<String, Object>> getAuditEvents() {
        return auditService.getAllAuditEvents();
    }
}
