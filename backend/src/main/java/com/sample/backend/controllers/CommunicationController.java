package com.sample.backend.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.sample.backend.security.SecurityUtils;
import com.sample.backend.services.CommunicationService;

@RestController
@RequestMapping("/api")
public class CommunicationController {

    private final CommunicationService commService;
    private final SecurityUtils securityUtils;

    public CommunicationController(CommunicationService commService, SecurityUtils securityUtils) {
        this.commService = commService;
        this.securityUtils = securityUtils;
    }

    @GetMapping("/need-reports/messages")
    public List<Map<String, Object>> getAllReportMessages() {
        return commService.getThreadMessages("REPORT", null);
    }

    @GetMapping("/need-reports/{reportId}/messages")
    public List<Map<String, Object>> getReportMessages(@PathVariable Long reportId) {
        return commService.getThreadMessages("REPORT", reportId);
    }

    @PostMapping("/need-reports/{reportId}/messages")
    public ResponseEntity<Map<String, Object>> postReportMessage(
            @PathVariable Long reportId,
            @RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                commService.postThreadMessage("REPORT", reportId,
                        str(body, "message_type", "messageType"),
                        str(body, "message"),
                        str(body, "attachment"),
                        securityUtils.getCurrentUser()));
    }

    @GetMapping("/resources/ngo-requests/messages")
    public List<Map<String, Object>> getAllNgoMessages() {
        return commService.getThreadMessages("NGO_REQUEST", null);
    }

    @GetMapping("/resources/ngo-requests/{ngoRequestId}/messages")
    public List<Map<String, Object>> getNgoMessages(@PathVariable Long ngoRequestId) {
        return commService.getThreadMessages("NGO_REQUEST", ngoRequestId);
    }

    @PostMapping("/resources/ngo-requests/{ngoRequestId}/messages")
    public ResponseEntity<Map<String, Object>> postNgoMessage(
            @PathVariable Long ngoRequestId,
            @RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                commService.postThreadMessage("NGO_REQUEST", ngoRequestId,
                        str(body, "message_type", "messageType"),
                        str(body, "message"),
                        str(body, "attachment"),
                        securityUtils.getCurrentUser()));
    }

    @GetMapping("/deliveries/tasks/messages")
    public List<Map<String, Object>> getAllDeliveryMessages() {
        return commService.getThreadMessages("DISPATCH_TASK", null);
    }

    @GetMapping("/deliveries/tasks/{taskId}/messages")
    public List<Map<String, Object>> getDeliveryMessages(@PathVariable Long taskId) {
        return commService.getThreadMessages("DISPATCH_TASK", taskId);
    }

    @PostMapping("/deliveries/tasks/{taskId}/messages")
    public ResponseEntity<Map<String, Object>> postDeliveryMessage(
            @PathVariable Long taskId,
            @RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                commService.postThreadMessage("DISPATCH_TASK", taskId,
                        str(body, "message_type", "messageType"),
                        str(body, "message"),
                        str(body, "attachment"),
                        securityUtils.getCurrentUser()));
    }

    @GetMapping("/announcements")
    public List<Map<String, Object>> getAnnouncements() {
        return commService.getAnnouncements(securityUtils.getCurrentUser());
    }

    @PostMapping("/announcements")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> broadcastAnnouncement(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(commService.broadcastAnnouncement(body, securityUtils.getCurrentUser()));
    }

    private String str(Map<String, Object> map, String... keys) {
        for (String k : keys) {
            Object v = map.get(k);
            if (v != null && !v.toString().isBlank()) return v.toString();
        }
        return null;
    }
}
