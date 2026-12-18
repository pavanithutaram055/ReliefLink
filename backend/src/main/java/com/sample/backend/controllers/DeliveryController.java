package com.sample.backend.controllers;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.sample.backend.exception.BadRequestException;
import com.sample.backend.security.SecurityUtils;
import com.sample.backend.services.DeliveryService;

@RestController
@RequestMapping("/api")
public class DeliveryController {

    private final DeliveryService deliveryService;
    private final SecurityUtils securityUtils;

    public DeliveryController(DeliveryService deliveryService, SecurityUtils securityUtils) {
        this.deliveryService = deliveryService;
        this.securityUtils = securityUtils;
    }

    // --- Delivery Plans ---

    @GetMapping("/deliveries/plans")
    public List<Map<String, Object>> getPlans() {
        return deliveryService.getAllPlans();
    }

    @PostMapping("/deliveries/plans")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> createPlan(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(deliveryService.createPlan(body, securityUtils.getCurrentUser()));
    }

    // --- Dispatch Tasks (supports Handbook /api/dispatches and Frontend /api/deliveries/tasks) ---

    @GetMapping({"/dispatches", "/deliveries/tasks"})
    public List<Map<String, Object>> getTasks(
            @RequestParam(name = "volunteer_id", required = false) Long volunteerId,
            @RequestParam(required = false) String status) {
        return deliveryService.getAllTasks(volunteerId, status);
    }

    @GetMapping({"/dispatches/{id}", "/deliveries/tasks/{id}"})
    public ResponseEntity<Map<String, Object>> getTask(@PathVariable Long id) {
        return ResponseEntity.ok(deliveryService.getTaskById(id));
    }

    @PostMapping({"/dispatches", "/deliveries/tasks"})
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> createDispatch(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(deliveryService.createDispatch(body, securityUtils.getCurrentUser()));
    }

    @PostMapping({"/dispatches/{taskId}/assign", "/deliveries/tasks/{taskId}/assign"})
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> assignVolunteer(
            @PathVariable Long taskId,
            @RequestBody Map<String, Object> body) {
        Object vid = body.get("volunteer_id") != null ? body.get("volunteer_id") : body.get("volunteerId");
        if (vid == null) {
            throw new BadRequestException("volunteer_id is required");
        }
        return ResponseEntity.ok(
                deliveryService.assignVolunteer(taskId, Long.valueOf(vid.toString()), securityUtils.getCurrentUser()));
    }

    @PatchMapping({"/dispatches/{id}/status", "/deliveries/tasks/{id}/status"})
    @PreAuthorize("hasAnyRole('VOLUNTEER','COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String status = body.get("status") != null
                ? body.get("status").toString()
                : (body.get("task_status") != null ? body.get("task_status").toString() : null);
        String reason = body.get("decline_reason") != null
                ? body.get("decline_reason").toString()
                : (body.get("reason") != null ? body.get("reason").toString() : null);
        return ResponseEntity.ok(
                deliveryService.updateDispatchStatus(id, status, reason, securityUtils.getCurrentUser()));
    }

    // --- Volunteer Assignments ---

    @GetMapping("/deliveries/assignments")
    public List<Map<String, Object>> getAssignments() {
        return deliveryService.getAllAssignments();
    }

    @PatchMapping("/deliveries/assignments/{assignmentId}")
    @PreAuthorize("hasAnyRole('VOLUNTEER','ADMIN')")
    public ResponseEntity<Map<String, Object>> respondToAssignment(
            @PathVariable Long assignmentId,
            @RequestBody Map<String, Object> body) {
        String status = body.get("assignment_status") != null
                ? body.get("assignment_status").toString()
                : (body.get("status") != null ? body.get("status").toString() : null);
        String reason = body.get("decline_reason") != null
                ? body.get("decline_reason").toString()
                : (body.get("declineReason") != null ? body.get("declineReason").toString() : null);
        return ResponseEntity.ok(
                deliveryService.respondToAssignment(assignmentId, status, reason, securityUtils.getCurrentUser()));
    }

    // --- Delivery Proofs & Delivery Confirmation ---

    @GetMapping("/deliveries/proofs")
    public List<Map<String, Object>> getProofs() {
        return deliveryService.getAllProofs();
    }

    @PostMapping(value = {"/dispatches/{id}/confirm-delivery", "/deliveries/tasks/{id}/proofs"},
            consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasAnyRole('VOLUNTEER','COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> confirmDeliveryJson(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        Object qObj = body.get("quantity_delivered") != null
                ? body.get("quantity_delivered")
                : (body.get("quantityDelivered") != null ? body.get("quantityDelivered") : body.get("quantity"));
        BigDecimal qty = qObj != null ? new BigDecimal(qObj.toString()) : null;
        String ack = body.get("acknowledgement_details") != null
                ? body.get("acknowledgement_details").toString()
                : (body.get("acknowledgementDetails") != null ? body.get("acknowledgementDetails").toString() : null);
        String imgPath = body.get("image_path") != null ? body.get("image_path").toString() : null;
        Object needObj = body.get("aid_need_id") != null ? body.get("aid_need_id") : body.get("aidNeedId");
        Long aidNeedId = needObj != null ? Long.valueOf(needObj.toString()) : null;

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(deliveryService.confirmDelivery(id, qty, ack, null, imgPath, aidNeedId, securityUtils.getCurrentUser()));
    }

    @PostMapping(value = {"/dispatches/{id}/confirm-delivery", "/deliveries/tasks/{id}/proofs"},
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('VOLUNTEER','COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> confirmDeliveryMultipart(
            @PathVariable Long id,
            @RequestParam(name = "quantity_delivered") BigDecimal qty,
            @RequestParam(name = "acknowledgement_details") String ack,
            @RequestParam(name = "image", required = false) MultipartFile image,
            @RequestParam(name = "file", required = false) MultipartFile file,
            @RequestParam(name = "aid_need_id", required = false) Long aidNeedId) {
        MultipartFile upload = image != null ? image : file;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(deliveryService.confirmDelivery(id, qty, ack, upload, null, aidNeedId, securityUtils.getCurrentUser()));
    }

    @PatchMapping("/deliveries/proofs/{proofId}/verify")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> verifyProof(
            @PathVariable Long proofId,
            @RequestBody Map<String, Object> body) {
        String status = body.get("verification_status") != null
                ? body.get("verification_status").toString()
                : (body.get("status") != null ? body.get("status").toString() : null);
        Object needObj = body.get("aid_need_id") != null ? body.get("aid_need_id") : body.get("aidNeedId");
        Long aidNeedId = needObj != null ? Long.valueOf(needObj.toString()) : null;
        return ResponseEntity.ok(
                deliveryService.verifyDeliveryProof(proofId, status, aidNeedId, securityUtils.getCurrentUser()));
    }
}
