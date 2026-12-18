package com.sample.backend.controllers;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.sample.backend.exception.BadRequestException;
import com.sample.backend.security.SecurityUtils;
import com.sample.backend.services.ResourceService;

@RestController
@RequestMapping("/api")
public class ResourceController {

    private final ResourceService resourceService;
    private final SecurityUtils securityUtils;

    public ResourceController(ResourceService resourceService, SecurityUtils securityUtils) {
        this.resourceService = resourceService;
        this.securityUtils = securityUtils;
    }

    // --- Aid Needs (supports both Handbook /api/needs and Frontend /api/resources/aid-needs) ---

    @GetMapping({"/needs", "/resources/aid-needs"})
    public List<Map<String, Object>> getAidNeeds(
            @RequestParam(required = false) String status,
            @RequestParam(name = "affected_area_id", required = false) Long affectedAreaId) {
        return resourceService.getAllAidNeeds(status, affectedAreaId);
    }

    @GetMapping({"/needs/{id}", "/resources/aid-needs/{id}"})
    public ResponseEntity<Map<String, Object>> getAidNeed(@PathVariable Long id) {
        return ResponseEntity.ok(resourceService.getAidNeedById(id));
    }

    @PostMapping({"/needs", "/resources/aid-needs"})
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN','VOLUNTEER','USER')")
    public ResponseEntity<Map<String, Object>> createAidNeed(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(resourceService.createAidNeed(body, securityUtils.getCurrentUser()));
    }

    // --- Resource Offers (supports both Handbook /api/offers and Frontend /api/resources/offers) ---

    @GetMapping({"/offers", "/resources/offers"})
    public List<Map<String, Object>> getOffers(
            @RequestParam(name = "ngo_id", required = false) Long ngoId) {
        return resourceService.getAllOffers(ngoId);
    }

    @PostMapping({"/offers", "/resources/offers"})
    @PreAuthorize("hasAnyRole('NGO','ADMIN')")
    public ResponseEntity<Map<String, Object>> createOffer(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(resourceService.createOffer(body, securityUtils.getCurrentUser()));
    }

    @PutMapping({"/offers/{id}", "/resources/offers/{id}"})
    @PreAuthorize("hasAnyRole('NGO','ADMIN')")
    public ResponseEntity<Map<String, Object>> updateOffer(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(resourceService.updateOffer(id, body, securityUtils.getCurrentUser()));
    }

    // --- NGO Resource Requests & Negotiation ---

    @GetMapping("/resources/ngo-requests")
    public List<Map<String, Object>> getNgoRequests(
            @RequestParam(name = "ngo_id", required = false) Long ngoId) {
        return resourceService.getAllNgoRequests(ngoId);
    }

    @GetMapping("/resources/ngo-request-items")
    public List<Map<String, Object>> getNgoRequestItems() {
        return resourceService.getAllNgoRequestItems();
    }

    @PostMapping("/resources/ngo-requests")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> createNgoRequest(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(resourceService.createNgoRequest(body, securityUtils.getCurrentUser()));
    }

    @PatchMapping("/resources/ngo-requests/{id}/respond")
    @PreAuthorize("hasAnyRole('NGO','ADMIN')")
    public ResponseEntity<Map<String, Object>> respondToNgoRequest(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(resourceService.respondToNgoRequest(id, body, securityUtils.getCurrentUser()));
    }

    @PatchMapping("/resources/ngo-requests/{id}/coordinator-decision")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> coordinatorDecision(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String decision = body.get("coordinator_decision") != null
                ? body.get("coordinator_decision").toString()
                : (body.get("decision") != null ? body.get("decision").toString() : null);
        return ResponseEntity.ok(resourceService.updateCoordinatorDecision(id, decision, securityUtils.getCurrentUser()));
    }

    @PatchMapping("/resources/ngo-requests/{id}/revise")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> reviseNgoRequest(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        Object qObj = body.get("revised_quantity") != null ? body.get("revised_quantity") : body.get("revisedQuantity");
        if (qObj == null) {
            throw new BadRequestException("revised_quantity is required");
        }
        BigDecimal qty = new BigDecimal(qObj.toString());
        String note = body.get("note") != null ? body.get("note").toString() : "";
        return ResponseEntity.ok(resourceService.reviseNgoRequest(id, qty, note, securityUtils.getCurrentUser()));
    }

    // --- Allocations (supports both Handbook POST /api/needs/{id}/allocations and Frontend /api/resources/allocations) ---

    @GetMapping("/resources/allocations")
    public List<Map<String, Object>> getAllAllocations(
            @RequestParam(name = "aid_need_id", required = false) Long aidNeedId) {
        return resourceService.getAllAllocations(aidNeedId);
    }

    @GetMapping("/needs/{id}/allocations")
    public List<Map<String, Object>> getAllocationsForNeed(@PathVariable Long id) {
        return resourceService.getAllAllocations(id);
    }

    @PostMapping("/needs/{id}/allocations")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> allocateForNeed(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(resourceService.allocateForNeed(id, body, securityUtils.getCurrentUser()));
    }

    @PostMapping("/resources/allocations")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public ResponseEntity<Map<String, Object>> createAllocation(@RequestBody Map<String, Object> body) {
        Object needIdObj = body.get("aid_need_id") != null ? body.get("aid_need_id") : body.get("aidNeedId");
        if (needIdObj == null) {
            throw new BadRequestException("aid_need_id is required");
        }
        Long needId = Long.valueOf(needIdObj.toString());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(resourceService.allocateForNeed(needId, body, securityUtils.getCurrentUser()));
    }
}
