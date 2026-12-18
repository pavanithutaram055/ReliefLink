package com.sample.backend.controllers;

import com.sample.backend.models.*;
import com.sample.backend.repository.*;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    private final AidNeedRepository aidNeedRepository;
    private final ResourceOfferRepository resourceOfferRepository;
    private final NgoResourceRequestRepository requestRepository;
    private final NgoResourceRequestItemRepository itemRepository;
    private final AllocationRepository allocationRepository;

    public ResourceController(
            AidNeedRepository aidNeedRepository,
            ResourceOfferRepository resourceOfferRepository,
            NgoResourceRequestRepository requestRepository,
            NgoResourceRequestItemRepository itemRepository,
            AllocationRepository allocationRepository) {

        this.aidNeedRepository = aidNeedRepository;
        this.resourceOfferRepository = resourceOfferRepository;
        this.requestRepository = requestRepository;
        this.itemRepository = itemRepository;
        this.allocationRepository = allocationRepository;
    }

    // Aid Needs

    @GetMapping("/needs")
    public List<AidNeed> getAidNeeds() {
        return aidNeedRepository.findAll();
    }

    @PostMapping("/needs")
    public AidNeed createAidNeed(@RequestBody AidNeed need) {
        return aidNeedRepository.save(need);
    }

    @GetMapping("/needs/{id}")
    public ResponseEntity<AidNeed> getAidNeed(@PathVariable Long id) {
        return aidNeedRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // NGO Resource Offers

    @GetMapping("/offers")
    public List<ResourceOffer> getResourceOffers() {
        return resourceOfferRepository.findAll();
    }

    @PostMapping("/offers")
    public ResourceOffer createResourceOffer(
            @RequestBody ResourceOffer offer) {
        return resourceOfferRepository.save(offer);
    }

    // NGO Resource Requests

    @GetMapping("/requests")
    public List<NgoResourceRequest> getRequests() {
        return requestRepository.findAll();
    }

    @PostMapping("/requests")
    public NgoResourceRequest createRequest(
            @RequestBody NgoResourceRequest request) {
        return requestRepository.save(request);
    }

    @PutMapping("/requests/{id}/status")
    public ResponseEntity<NgoResourceRequest> updateRequestStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return requestRepository.findById(id).map(request -> {
            request.setResponseStatus(status);
            return ResponseEntity.ok(requestRepository.save(request));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/requests/{id}/decision")
    public ResponseEntity<NgoResourceRequest> updateDecision(
            @PathVariable Long id,
            @RequestParam String decision) {

        return requestRepository.findById(id).map(request -> {
            request.setCoordinatorDecision(decision);
            return ResponseEntity.ok(requestRepository.save(request));
        }).orElse(ResponseEntity.notFound().build());
    }

    // Request Items

    @GetMapping("/request-items")
    public List<NgoResourceRequestItem> getRequestItems() {
        return itemRepository.findAll();
    }

    @PostMapping("/request-items")
    public NgoResourceRequestItem createRequestItem(
            @RequestBody NgoResourceRequestItem item) {
        return itemRepository.save(item);
    }

    // Allocations

    @GetMapping("/allocations")
    public List<Allocation> getAllocations() {
        return allocationRepository.findAll();
    }

    @PostMapping("/allocations")
    public Allocation createAllocation(
            @RequestBody Allocation allocation) {
        return allocationRepository.save(allocation);
    }
}
