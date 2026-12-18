package com.sample.backend.services;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.backend.document.ThreadMessageDocument;
import com.sample.backend.exception.BadRequestException;
import com.sample.backend.exception.ConflictException;
import com.sample.backend.exception.ForbiddenException;
import com.sample.backend.exception.ResourceNotFoundException;
import com.sample.backend.exception.UnprocessableEntityException;
import com.sample.backend.models.AidNeed;
import com.sample.backend.models.Allocation;
import com.sample.backend.models.NgoResourceRequest;
import com.sample.backend.models.NgoResourceRequestItem;
import com.sample.backend.models.PartnerOrganization;
import com.sample.backend.models.ResourceOffer;
import com.sample.backend.models.User;
import com.sample.backend.repository.AffectedAreaRepository;
import com.sample.backend.repository.AidNeedRepository;
import com.sample.backend.repository.AllocationRepository;
import com.sample.backend.repository.NgoResourceRequestItemRepository;
import com.sample.backend.repository.NgoResourceRequestRepository;
import com.sample.backend.repository.PartnerOrganizationRepository;
import com.sample.backend.repository.ResourceOfferRepository;
import com.sample.backend.repository.mongodb.ThreadMessageMongoRepository;

@Service
public class ResourceService {

    private final AidNeedRepository aidNeedRepository;
    private final ResourceOfferRepository offerRepository;
    private final NgoResourceRequestRepository requestRepository;
    private final NgoResourceRequestItemRepository itemRepository;
    private final AllocationRepository allocationRepository;
    private final PartnerOrganizationRepository partnerRepository;
    private final AffectedAreaRepository areaRepository;
    private final ThreadMessageMongoRepository threadRepository;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public ResourceService(
            AidNeedRepository aidNeedRepository,
            ResourceOfferRepository offerRepository,
            NgoResourceRequestRepository requestRepository,
            NgoResourceRequestItemRepository itemRepository,
            AllocationRepository allocationRepository,
            PartnerOrganizationRepository partnerRepository,
            AffectedAreaRepository areaRepository,
            ThreadMessageMongoRepository threadRepository,
            AuditService auditService,
            NotificationService notificationService) {
        this.aidNeedRepository = aidNeedRepository;
        this.offerRepository = offerRepository;
        this.requestRepository = requestRepository;
        this.itemRepository = itemRepository;
        this.allocationRepository = allocationRepository;
        this.partnerRepository = partnerRepository;
        this.areaRepository = areaRepository;
        this.threadRepository = threadRepository;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    public List<Map<String, Object>> getAllAidNeeds(String status, Long affectedAreaId) {
        return aidNeedRepository.findAll().stream()
                .filter(n -> status == null || status.isBlank() || status.equalsIgnoreCase(n.getStatus()))
                .filter(n -> affectedAreaId == null || affectedAreaId.equals(n.getAffectedAreaId()))
                .map(n -> ApiMappers.aidNeed(n, allocationRepository.sumConfirmedQuantityByAidNeedId(n.getId())))
                .toList();
    }

    public Map<String, Object> getAidNeedById(Long id) {
        AidNeed need = aidNeedRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Aid need not found: " + id));
        return ApiMappers.aidNeed(need, allocationRepository.sumConfirmedQuantityByAidNeedId(need.getId()));
    }

    @Transactional
    public Map<String, Object> createAidNeed(Map<String, Object> body, User actor) {
        Long areaId = lng(body, "affected_area_id", "affectedAreaId");
        String resourceName = str(body, "resource_name", "resourceName");
        BigDecimal requiredQty = dec(body, "required_quantity", "requiredQuantity", "quantity");

        if (areaId == null) {
            throw new BadRequestException("affected_area_id is required");
        }
        areaRepository.findById(areaId)
                .orElseThrow(() -> new ResourceNotFoundException("Affected area not found: " + areaId));
        if (resourceName == null || resourceName.isBlank()) {
            throw new BadRequestException("resource_name is required");
        }
        if (requiredQty == null || requiredQty.signum() <= 0) {
            throw new UnprocessableEntityException("required_quantity must be greater than zero");
        }

        AidNeed need = new AidNeed();
        need.setAffectedAreaId(areaId);
        need.setResourceName(resourceName.trim());
        need.setRequiredQuantity(requiredQty);
        need.setFulfilledQuantity(BigDecimal.ZERO);
        String unit = str(body, "unit");
        need.setUnit(unit != null ? unit.trim() : "Units");
        String priority = str(body, "priority");
        need.setPriority(priority != null ? priority.trim().toUpperCase() : "HIGH");
        need.setStatus("OPEN");

        AidNeed saved = aidNeedRepository.save(need);
        auditService.record(actor, "AID_NEED_CREATED", "aid_needs#" + saved.getId(),
                null, "OPEN", saved.getResourceName() + " (" + saved.getRequiredQuantity() + " " + saved.getUnit() + ")");
        return ApiMappers.aidNeed(saved, BigDecimal.ZERO);
    }

    public List<Map<String, Object>> getAllOffers(Long ngoId) {
        List<ResourceOffer> offers = ngoId != null
                ? offerRepository.findByNgoId(ngoId)
                : offerRepository.findAll();
        return offers.stream().map(ApiMappers::resourceOffer).toList();
    }

    @Transactional
    public Map<String, Object> createOffer(Map<String, Object> body, User actor) {
        PartnerOrganization org;
        if (actor.getRole() == User.Role.NGO) {
            org = partnerRepository.findByUserId(actor.getId())
                    .orElseThrow(() -> new ForbiddenException("No partner organization profile found for this NGO user"));
        } else if (actor.getRole() == User.Role.ADMIN) {
            Long ngoId = lng(body, "ngo_id", "ngoId", "partner_id", "partnerId");
            if (ngoId == null) {
                throw new BadRequestException("ngo_id is required when publishing an offer as ADMIN");
            }
            org = partnerRepository.findById(ngoId)
                    .orElseThrow(() -> new ResourceNotFoundException("Partner organization not found: " + ngoId));
        } else {
            throw new ForbiddenException("Only verified partner NGOs can publish resource offers");
        }

        // Mandatory Rule 1: Only verified partners can publish resource offers
        if (!"VERIFIED".equalsIgnoreCase(org.getVerificationStatus())) {
            throw new ForbiddenException(
                    "Only VERIFIED partner organizations can publish resource offers. Current status: " + org.getVerificationStatus());
        }

        String resourceName = str(body, "resource_name", "resourceName");
        BigDecimal totalQty = dec(body, "total_quantity", "totalQuantity", "quantity");
        if (resourceName == null || resourceName.isBlank()) {
            throw new BadRequestException("resource_name is required");
        }
        if (totalQty == null || totalQty.signum() <= 0) {
            throw new UnprocessableEntityException("total_quantity must be greater than zero");
        }

        ResourceOffer offer = new ResourceOffer();
        offer.setNgoId(org.getId());
        offer.setResourceName(resourceName.trim());
        offer.setTotalQuantity(totalQty);
        offer.setReservedQuantity(BigDecimal.ZERO);
        String unit = str(body, "unit");
        offer.setUnit(unit != null ? unit.trim() : "Units");
        String expiry = str(body, "expiry_date", "expiryDate");
        if (expiry != null) {
            offer.setExpiryDate(LocalDate.parse(expiry));
        }
        offer.setAvailabilityStatus("AVAILABLE");

        ResourceOffer saved = offerRepository.save(offer);
        auditService.record(actor, "RESOURCE_OFFER_PUBLISHED", "resource_offers#" + saved.getId(),
                null, "AVAILABLE", org.getOrganizationName() + ": " + saved.getResourceName() + " (" + saved.getTotalQuantity() + " " + saved.getUnit() + ")");
        notificationService.notifyRoles(
                List.of("COORDINATOR", "ADMIN"),
                "RESOURCE_OFFER_PUBLISHED",
                "New Resource Offer: " + saved.getResourceName(),
                org.getOrganizationName() + " published " + saved.getTotalQuantity() + " " + saved.getUnit() + ".",
                actor,
                saved.getId(),
                "OFFER-" + saved.getId(),
                "/coordinator/ngo-coordination");

        return ApiMappers.resourceOffer(saved);
    }

    @Transactional
    public Map<String, Object> updateOffer(Long id, Map<String, Object> body, User actor) {
        ResourceOffer offer = offerRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Resource offer not found: " + id));
        PartnerOrganization org = partnerRepository.findById(offer.getNgoId())
                .orElseThrow(() -> new ResourceNotFoundException("Partner organization not found"));
        if (actor.getRole() != User.Role.ADMIN && !org.getUserId().equals(actor.getId())) {
            throw new ForbiddenException("You can only modify your own organization's resource offers");
        }
        if (!"VERIFIED".equalsIgnoreCase(org.getVerificationStatus())) {
            throw new ForbiddenException("Only verified partners can update resource offers");
        }

        String name = str(body, "resource_name", "resourceName");
        if (name != null) offer.setResourceName(name.trim());

        BigDecimal newTotal = dec(body, "total_quantity", "totalQuantity");
        if (newTotal != null) {
            BigDecimal reserved = offer.getReservedQuantity() != null ? offer.getReservedQuantity() : BigDecimal.ZERO;
            if (newTotal.compareTo(reserved) < 0) {
                throw new ConflictException("total_quantity cannot be less than already reserved quantity (" + reserved + ")");
            }
            offer.setTotalQuantity(newTotal);
            offer.setAvailabilityStatus(newTotal.compareTo(reserved) == 0 ? "DEPLETED" : "AVAILABLE");
        }
        String unit = str(body, "unit");
        if (unit != null) offer.setUnit(unit.trim());
        String expiry = str(body, "expiry_date", "expiryDate");
        if (expiry != null) offer.setExpiryDate(LocalDate.parse(expiry));
        String status = str(body, "availability_status", "availabilityStatus");
        if (status != null) offer.setAvailabilityStatus(status.trim().toUpperCase());

        ResourceOffer saved = offerRepository.save(offer);
        auditService.record(actor, "RESOURCE_OFFER_UPDATED", "resource_offers#" + id, null, saved.getAvailabilityStatus(), saved.getResourceName());
        return ApiMappers.resourceOffer(saved);
    }

    public List<Map<String, Object>> getAllNgoRequests(Long ngoId) {
        List<NgoResourceRequest> list = ngoId != null
                ? requestRepository.findByNgoId(ngoId)
                : requestRepository.findAll();
        return list.stream().map(ApiMappers::ngoResourceRequest).toList();
    }

    public List<Map<String, Object>> getAllNgoRequestItems() {
        return itemRepository.findAll().stream().map(ApiMappers::ngoResourceRequestItem).toList();
    }

    @Transactional
    public Map<String, Object> createNgoRequest(Map<String, Object> body, User coordinator) {
        Long aidNeedId = lng(body, "aid_need_id", "aidNeedId");
        Long ngoId = lng(body, "ngo_id", "ngoId");
        Long offerId = lng(body, "resource_offer_id", "resourceOfferId");
        BigDecimal requestedQty = dec(body, "requested_quantity", "requestedQuantity");

        if (aidNeedId == null || ngoId == null) {
            throw new BadRequestException("aid_need_id and ngo_id are required");
        }
        AidNeed need = aidNeedRepository.findById(aidNeedId)
                .orElseThrow(() -> new ResourceNotFoundException("Aid need not found: " + aidNeedId));
        PartnerOrganization org = partnerRepository.findById(ngoId)
                .orElseThrow(() -> new ResourceNotFoundException("Partner organization not found: " + ngoId));
        if (!"VERIFIED".equalsIgnoreCase(org.getVerificationStatus())) {
            throw new UnprocessableEntityException("Resource requests can only be sent to VERIFIED partner organizations");
        }

        NgoResourceRequest req = new NgoResourceRequest();
        req.setAidNeedId(aidNeedId);
        req.setNgoId(ngoId);
        req.setRequestedBy(coordinator.getId());
        req.setResponseStatus("PENDING");
        req.setCoordinatorDecision("AWAITING_REVIEW");
        NgoResourceRequest savedReq = requestRepository.save(req);

        ResourceOffer offer = null;
        if (offerId != null) {
            offer = offerRepository.findById(offerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Resource offer not found: " + offerId));
        } else {
            List<ResourceOffer> orgOffers = offerRepository.findByNgoId(ngoId);
            if (!orgOffers.isEmpty()) {
                offer = orgOffers.get(0);
            }
        }

        NgoResourceRequestItem savedItem = null;
        if (offer != null) {
            NgoResourceRequestItem item = new NgoResourceRequestItem();
            item.setRequestId(savedReq.getId());
            item.setResourceOfferId(offer.getId());
            item.setRequestedQuantity(requestedQty != null ? requestedQty : need.getRequiredQuantity());
            item.setOfferedQuantity(BigDecimal.ZERO);
            savedItem = itemRepository.save(item);
        }

        auditService.record(coordinator, "NGO_RESOURCE_REQUEST_CREATED", "ngo_resource_requests#" + savedReq.getId(),
                null, "PENDING", "Requested " + need.getResourceName() + " from " + org.getOrganizationName());
        notificationService.notifyRoles(
                List.of("NGO"),
                "RESOURCE_REQUEST",
                "Resource Request Received: " + need.getResourceName(),
                coordinator.getFullName() + " requested " + (requestedQty != null ? requestedQty : need.getRequiredQuantity())
                        + " " + need.getUnit() + " from " + org.getOrganizationName(),
                coordinator,
                savedReq.getId(),
                "NGO-REQ-" + savedReq.getId(),
                "/ngo/requests");

        Map<String, Object> result = new LinkedHashMap<>(ApiMappers.ngoResourceRequest(savedReq));
        if (savedItem != null) {
            result.put("item", ApiMappers.ngoResourceRequestItem(savedItem));
        }
        return result;
    }

    @Transactional
    public Map<String, Object> respondToNgoRequest(Long requestId, Map<String, Object> body, User ngoUser) {
        NgoResourceRequest req = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("NGO resource request not found: " + requestId));
        PartnerOrganization org = partnerRepository.findById(req.getNgoId())
                .orElseThrow(() -> new ResourceNotFoundException("Partner organization not found"));
        if (ngoUser.getRole() != User.Role.ADMIN && !org.getUserId().equals(ngoUser.getId())) {
            throw new ForbiddenException("You can only respond to requests addressed to your organization");
        }
        if (!"VERIFIED".equalsIgnoreCase(org.getVerificationStatus())) {
            throw new ForbiddenException("Only verified partner organizations can accept resource requests");
        }

        String status = str(body, "response_status", "responseStatus");
        if (status == null) {
            throw new BadRequestException("response_status is required");
        }
        String normalized = status.trim().toUpperCase();
        if (!List.of("ACCEPTED", "PARTIALLY_ACCEPTED", "REJECTED").contains(normalized)) {
            throw new BadRequestException("Invalid response_status. Allowed: ACCEPTED, PARTIALLY_ACCEPTED, REJECTED");
        }

        BigDecimal offeredQty = dec(body, "offered_quantity", "offeredQuantity");
        String reason = str(body, "rejection_reason", "rejectionReason", "remarks", "note");

        List<NgoResourceRequestItem> items = itemRepository.findByRequestId(requestId);
        if (!items.isEmpty() && !"REJECTED".equals(normalized)) {
            NgoResourceRequestItem item = items.get(0);
            BigDecimal qty = offeredQty != null ? offeredQty : item.getRequestedQuantity();
            if (qty == null || qty.signum() <= 0) {
                throw new UnprocessableEntityException("offered_quantity must be greater than zero");
            }
            ResourceOffer offer = offerRepository.findById(item.getResourceOfferId()).orElse(null);
            if (offer != null) {
                BigDecimal available = offer.getTotalQuantity().subtract(offer.getReservedQuantity());
                if (qty.compareTo(available) > 0) {
                    throw new ConflictException("Offered quantity exceeds available warehouse inventory (" + available + ")");
                }
            }
            item.setOfferedQuantity(qty);
            itemRepository.save(item);
        }

        String oldStatus = req.getResponseStatus();
        req.setResponseStatus(normalized);
        NgoResourceRequest saved = requestRepository.save(req);

        if (reason != null && !reason.isBlank()) {
            ThreadMessageDocument msg = new ThreadMessageDocument();
            msg.setThreadType("NGO_REQUEST");
            msg.setReferenceId(requestId);
            msg.setReferenceCode("NGO-REQ-" + requestId);
            msg.setSenderId(ngoUser.getId());
            msg.setSenderName(ngoUser.getFullName());
            msg.setSenderRole(ngoUser.getRole().name());
            msg.setMessageType("NGO_RESPONSE_" + normalized);
            msg.setMessage(reason.trim());
            msg.setCreatedAt(Instant.now());
            threadRepository.save(msg);
        }

        auditService.record(ngoUser, "NGO_REQUEST_" + normalized, "ngo_resource_requests#" + requestId,
                oldStatus, normalized, reason);
        notificationService.notifyRoles(
                List.of("COORDINATOR", "ADMIN"),
                "NGO_RESPONSE_" + normalized,
                "NGO Responded (" + normalized + ") — NGO-REQ-" + requestId,
                org.getOrganizationName() + " responded " + normalized + (reason != null ? ": " + reason : ""),
                ngoUser,
                requestId,
                "NGO-REQ-" + requestId,
                "/coordinator/ngo-coordination");

        return ApiMappers.ngoResourceRequest(saved);
    }

    @Transactional
    public Map<String, Object> updateCoordinatorDecision(Long requestId, String decisionRaw, User coordinator) {
        NgoResourceRequest req = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("NGO resource request not found: " + requestId));
        if (decisionRaw == null || decisionRaw.isBlank()) {
            throw new BadRequestException("coordinator_decision is required");
        }
        String decision = decisionRaw.trim().toUpperCase();
        String oldDec = req.getCoordinatorDecision();
        req.setCoordinatorDecision(decision);
        NgoResourceRequest saved = requestRepository.save(req);
        auditService.record(coordinator, "COORDINATOR_DECISION_" + decision, "ngo_resource_requests#" + requestId,
                oldDec, decision, "Coordinator decision recorded");
        return ApiMappers.ngoResourceRequest(saved);
    }

    @Transactional
    public Map<String, Object> reviseNgoRequest(Long requestId, BigDecimal revisedQty, String note, User coordinator) {
        NgoResourceRequest req = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("NGO resource request not found: " + requestId));
        if (revisedQty == null || revisedQty.signum() <= 0) {
            throw new UnprocessableEntityException("revised_quantity must be greater than zero");
        }
        List<NgoResourceRequestItem> items = itemRepository.findByRequestId(requestId);
        if (!items.isEmpty()) {
            NgoResourceRequestItem item = items.get(0);
            item.setRequestedQuantity(revisedQty);
            itemRepository.save(item);
        }
        req.setResponseStatus("PENDING");
        req.setCoordinatorDecision("AWAITING_REVIEW");
        NgoResourceRequest saved = requestRepository.save(req);

        ThreadMessageDocument msg = new ThreadMessageDocument();
        msg.setThreadType("NGO_REQUEST");
        msg.setReferenceId(requestId);
        msg.setReferenceCode("NGO-REQ-" + requestId);
        msg.setSenderId(coordinator.getId());
        msg.setSenderName(coordinator.getFullName());
        msg.setSenderRole(coordinator.getRole().name());
        msg.setMessageType("REVISED_REQUEST");
        msg.setMessage("Revised requested quantity to " + revisedQty + ". " + (note != null ? note : ""));
        msg.setCreatedAt(Instant.now());
        threadRepository.save(msg);

        auditService.record(coordinator, "NGO_REQUEST_REVISED", "ngo_resource_requests#" + requestId,
                null, "PENDING", "Revised qty to " + revisedQty);
        return ApiMappers.ngoResourceRequest(saved);
    }

    public List<Map<String, Object>> getAllAllocations(Long aidNeedId) {
        List<Allocation> list = aidNeedId != null
                ? allocationRepository.findByAidNeedId(aidNeedId)
                : allocationRepository.findAll();
        return list.stream().map(ApiMappers::allocation).toList();
    }

    /**
     * Transactional, concurrency-safe allocation engine (supports single or multi-offer partial allocations).
     * Uses PESSIMISTIC_WRITE locks on both AidNeed and ResourceOffer to prevent race conditions / over-allocation.
     * NEVER marks AidNeed as FULFILLED solely on allocation — fulfillment happens only upon verified delivery.
     */
    @Transactional
    @SuppressWarnings("unchecked")
    public Map<String, Object> allocateForNeed(Long aidNeedId, Map<String, Object> body, User coordinator) {
        if (coordinator.getRole() != User.Role.COORDINATOR && coordinator.getRole() != User.Role.ADMIN) {
            throw new ForbiddenException("Only authorized coordinators can allocate resources");
        }

        // Lock the AidNeed row for update to prevent concurrent over-allocation on the need side
        AidNeed need = aidNeedRepository.findByIdForUpdate(aidNeedId)
                .orElseThrow(() -> new ResourceNotFoundException("Aid need not found: " + aidNeedId));

        List<Map<String, Object>> allocationSpecs = new ArrayList<>();
        if (body.get("allocations") instanceof List<?> rawList && !rawList.isEmpty()) {
            for (Object entry : rawList) {
                if (entry instanceof Map<?, ?> m) {
                    allocationSpecs.add((Map<String, Object>) m);
                }
            }
        } else {
            allocationSpecs.add(body);
        }

        List<Map<String, Object>> createdAllocations = new ArrayList<>();
        BigDecimal alreadyAllocated = allocationRepository.sumConfirmedQuantityByAidNeedId(aidNeedId);

        for (Map<String, Object> spec : allocationSpecs) {
            Long requestItemId = lng(spec, "request_item_id", "requestItemId");
            Long ngoRequestId = lng(spec, "ngo_request_id", "ngoRequestId", "request_id", "requestId");
            Long offerId = lng(spec, "resource_offer_id", "resourceOfferId", "offer_id", "offerId");
            BigDecimal qty = dec(spec, "confirmed_quantity", "confirmedQuantity", "quantity");

            NgoResourceRequestItem item;
            if (requestItemId != null) {
                item = itemRepository.findById(requestItemId)
                        .orElseThrow(() -> new ResourceNotFoundException("Request item not found: " + requestItemId));
                if (offerId == null) {
                    offerId = item.getResourceOfferId();
                }
                if (qty == null) {
                    qty = item.getOfferedQuantity() != null && item.getOfferedQuantity().signum() > 0
                            ? item.getOfferedQuantity()
                            : item.getRequestedQuantity();
                }
            } else if (ngoRequestId != null) {
                List<NgoResourceRequestItem> items = itemRepository.findByRequestId(ngoRequestId);
                if (items.isEmpty()) {
                    throw new ResourceNotFoundException("No request items found for NGO request: " + ngoRequestId);
                }
                item = items.get(0);
                offerId = item.getResourceOfferId();
                if (qty == null) {
                    qty = item.getOfferedQuantity() != null && item.getOfferedQuantity().signum() > 0
                            ? item.getOfferedQuantity()
                            : item.getRequestedQuantity();
                }
            } else if (offerId != null) {
                item = null; // Will be created automatically after locking & verifying offer
            } else {
                throw new BadRequestException("Provide resource_offer_id (offer_id) or request_item_id for allocation");
            }

            if (qty == null || qty.signum() <= 0) {
                throw new UnprocessableEntityException("Allocation quantity must be greater than zero");
            }

            // Lock the ResourceOffer row for update to prevent concurrent over-allocation on inventory
            Long finalOfferId = offerId;
            ResourceOffer offer = offerRepository.findByIdForUpdate(finalOfferId)
                    .orElseThrow(() -> new ResourceNotFoundException("Resource offer not found: " + finalOfferId));

            PartnerOrganization partner = partnerRepository.findById(offer.getNgoId())
                    .orElseThrow(() -> new ResourceNotFoundException("Partner organization not found for offer"));
            if (!"VERIFIED".equalsIgnoreCase(partner.getVerificationStatus())) {
                throw new ForbiddenException("Cannot allocate resources from an unverified partner organization");
            }

            BigDecimal reserved = offer.getReservedQuantity() != null ? offer.getReservedQuantity() : BigDecimal.ZERO;
            BigDecimal available = offer.getTotalQuantity().subtract(reserved);
            if (qty.compareTo(available) > 0) {
                throw new ConflictException(
                        "Allocation quantity (" + qty + ") exceeds available offer quantity (" + available + ")");
            }

            BigDecimal remainingNeed = need.getRequiredQuantity().subtract(alreadyAllocated);
            if (qty.compareTo(remainingNeed) > 0) {
                throw new ConflictException(
                        "Allocation quantity (" + qty + ") exceeds remaining unallocated need quantity (" + remainingNeed + ")");
            }

            if (item == null) {
                NgoResourceRequest autoReq = new NgoResourceRequest();
                autoReq.setAidNeedId(aidNeedId);
                autoReq.setNgoId(offer.getNgoId());
                autoReq.setRequestedBy(coordinator.getId());
                autoReq.setResponseStatus("ACCEPTED");
                autoReq.setCoordinatorDecision("APPROVED");
                autoReq = requestRepository.save(autoReq);

                NgoResourceRequestItem autoItem = new NgoResourceRequestItem();
                autoItem.setRequestId(autoReq.getId());
                autoItem.setResourceOfferId(offer.getId());
                autoItem.setRequestedQuantity(qty);
                autoItem.setOfferedQuantity(qty);
                item = itemRepository.save(autoItem);
            } else {
                requestRepository.findById(item.getRequestId()).ifPresent(r -> {
                    r.setCoordinatorDecision("APPROVED");
                    requestRepository.save(r);
                });
            }

            offer.setReservedQuantity(reserved.add(qty));
            BigDecimal newAvail = offer.getTotalQuantity().subtract(offer.getReservedQuantity());
            offer.setAvailabilityStatus(newAvail.signum() == 0 ? "DEPLETED" : "AVAILABLE");
            offerRepository.save(offer);

            Allocation allocation = new Allocation();
            allocation.setAidNeedId(aidNeedId);
            allocation.setRequestItemId(item.getId());
            allocation.setConfirmedQuantity(qty);
            allocation.setAllocationStatus("CONFIRMED");
            Allocation savedAlloc = allocationRepository.save(allocation);

            alreadyAllocated = alreadyAllocated.add(qty);

            Map<String, Object> allocMap = new LinkedHashMap<>(ApiMappers.allocation(savedAlloc));
            allocMap.put("resource_offer_id", offer.getId());
            allocMap.put("remaining_offer_quantity", newAvail);
            createdAllocations.add(allocMap);

            auditService.record(coordinator, "RESOURCE_ALLOCATED", "allocations#" + savedAlloc.getId(),
                    need.getStatus(),
                    alreadyAllocated.compareTo(need.getRequiredQuantity()) >= 0 ? "ALLOCATED" : "PARTIALLY_ALLOCATED",
                    "Allocated " + qty + " " + offer.getUnit() + " from offer#" + offer.getId() + " to aid_needs#" + aidNeedId);
        }

        // IMPORTANT HANDBOOK RULE: Do NOT mark a need FULFILLED merely because resources have been allocated.
        // Only mark ALLOCATED / PARTIALLY_ALLOCATED; FULFILLED happens upon verified delivery confirmation!
        if (!"FULFILLED".equalsIgnoreCase(need.getStatus())) {
            if (alreadyAllocated.compareTo(need.getRequiredQuantity()) >= 0) {
                need.setStatus("ALLOCATED");
            } else if (alreadyAllocated.signum() > 0) {
                need.setStatus("PARTIALLY_ALLOCATED");
            }
            aidNeedRepository.save(need);
        }

        notificationService.notifyRoles(
                List.of("NGO", "COORDINATOR", "ADMIN"),
                "ALLOCATION_CONFIRMED",
                "Resource Allocation Confirmed for " + need.getResourceName(),
                coordinator.getFullName() + " allocated resources for aid_needs#" + aidNeedId + " (total allocated: " + alreadyAllocated + "/" + need.getRequiredQuantity() + "). Ready for dispatch.",
                coordinator,
                aidNeedId,
                "NEED-" + aidNeedId,
                "/coordinator/dispatch");

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("aid_need", ApiMappers.aidNeed(need, alreadyAllocated));
        response.put("allocations", createdAllocations);
        if (createdAllocations.size() == 1) {
            response.putAll(createdAllocations.get(0));
        }
        return response;
    }

    private String str(Map<String, Object> map, String... keys) {
        for (String k : keys) {
            Object v = map.get(k);
            if (v != null && !v.toString().isBlank()) return v.toString();
        }
        return null;
    }

    private Long lng(Map<String, Object> map, String... keys) {
        String s = str(map, keys);
        return s != null ? Long.valueOf(s) : null;
    }

    private BigDecimal dec(Map<String, Object> map, String... keys) {
        String s = str(map, keys);
        if (s == null) return null;
        try {
            return new BigDecimal(s.trim());
        } catch (NumberFormatException e) {
            throw new BadRequestException("Invalid decimal quantity for " + keys[0]);
        }
    }
}
