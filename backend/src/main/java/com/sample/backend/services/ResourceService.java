
package com.sample.backend.services;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.backend.models.AidNeed;
import com.sample.backend.models.ResourceOffer;
import com.sample.backend.models.NgoResourceRequest;
import com.sample.backend.models.NgoResourceRequestItem;
import com.sample.backend.models.Allocation;

import com.sample.backend.repository.AidNeedRepository;
import com.sample.backend.repository.ResourceOfferRepository;
import com.sample.backend.repository.NgoResourceRequestRepository;
import com.sample.backend.repository.NgoResourceRequestItemRepository;
import com.sample.backend.repository.AllocationRepository;

@Service
public class ResourceService {

    private final AidNeedRepository aidNeedRepository;
    private final ResourceOfferRepository offerRepository;
    private final NgoResourceRequestRepository requestRepository;
    private final NgoResourceRequestItemRepository itemRepository;
    private final AllocationRepository allocationRepository;

    public ResourceService(
            AidNeedRepository aidNeedRepository,
            ResourceOfferRepository offerRepository,
            NgoResourceRequestRepository requestRepository,
            NgoResourceRequestItemRepository itemRepository,
            AllocationRepository allocationRepository) {

        this.aidNeedRepository = aidNeedRepository;
        this.offerRepository = offerRepository;
        this.requestRepository = requestRepository;
        this.itemRepository = itemRepository;
        this.allocationRepository = allocationRepository;
    }

    public List<AidNeed> getAllAidNeeds() {
        return aidNeedRepository.findAll();
    }

    public AidNeed createAidNeed(AidNeed need) {
        need.setFulfilledQuantity(
            need.getFulfilledQuantity() == null
                ? java.math.BigDecimal.ZERO
                : need.getFulfilledQuantity());

        return aidNeedRepository.save(need);
    }

    public List<ResourceOffer> getAllOffers() {
        return offerRepository.findAll();
    }

    public ResourceOffer createOffer(ResourceOffer offer) {
        offer.setReservedQuantity(
            offer.getReservedQuantity() == null
                ? java.math.BigDecimal.ZERO
                : offer.getReservedQuantity());

        return offerRepository.save(offer);
    }

    public ResourceOffer updateOffer(Long id, ResourceOffer updated) {

        ResourceOffer offer = offerRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException("Resource offer not found"));

        offer.setResourceName(updated.getResourceName());
        offer.setTotalQuantity(updated.getTotalQuantity());
        offer.setUnit(updated.getUnit());
        offer.setExpiryDate(updated.getExpiryDate());
        offer.setAvailabilityStatus(updated.getAvailabilityStatus());

        return offerRepository.save(offer);
    }

    public List<NgoResourceRequest> getAllRequests() {
        return requestRepository.findAll();
    }

    public NgoResourceRequest createRequest(NgoResourceRequest request) {
        request.setResponseStatus("PENDING");
        request.setCoordinatorDecision("AWAITING_REVIEW");
        return requestRepository.save(request);
    }

    public NgoResourceRequest updateResponse(
            Long id, String responseStatus) {

        NgoResourceRequest request = getRequest(id);
        request.setResponseStatus(responseStatus);

        return requestRepository.save(request);
    }

    public NgoResourceRequest updateCoordinatorDecision(
            Long id, String decision) {

        NgoResourceRequest request = getRequest(id);
        request.setCoordinatorDecision(decision);

        return requestRepository.save(request);
    }

    public NgoResourceRequest getRequest(Long id) {
        return requestRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException("Resource request not found"));
    }

    public List<NgoResourceRequestItem> getAllRequestItems() {
        return itemRepository.findAll();
    }

    public NgoResourceRequestItem addRequestItem(
            NgoResourceRequestItem item) {

        return itemRepository.save(item);
    }

    public List<Allocation> getAllAllocations() {
        return allocationRepository.findAll();
    }

    @Transactional
    public Allocation createAllocation(Allocation allocation) {

        AidNeed need = aidNeedRepository.findById(
                allocation.getAidNeedId())
                .orElseThrow(() ->
                    new IllegalArgumentException("Aid need not found"));

        NgoResourceRequestItem item = itemRepository.findById(
                allocation.getRequestItemId())
                .orElseThrow(() ->
                    new IllegalArgumentException("Request item not found"));

        ResourceOffer offer = offerRepository.findById(
                item.getResourceOfferId())
                .orElseThrow(() ->
                    new IllegalArgumentException("Resource offer not found"));

        java.math.BigDecimal quantity =
                allocation.getConfirmedQuantity();

        if (quantity == null || quantity.signum() <= 0) {
            throw new IllegalArgumentException(
                "Allocation quantity must be greater than zero");
        }

        if (quantity.compareTo(item.getOfferedQuantity()) > 0) {
            throw new IllegalArgumentException(
                "Allocation exceeds offered quantity");
        }

        java.math.BigDecimal available =
                offer.getTotalQuantity().subtract(
                    offer.getReservedQuantity());

        if (quantity.compareTo(available) > 0) {
            throw new IllegalArgumentException(
                "Insufficient available resource quantity");
        }

        java.math.BigDecimal remainingNeed =
                need.getRequiredQuantity().subtract(
                    need.getFulfilledQuantity());

        if (quantity.compareTo(remainingNeed) > 0) {
            throw new IllegalArgumentException(
                "Allocation exceeds remaining aid requirement");
        }

        offer.setReservedQuantity(
            offer.getReservedQuantity().add(quantity));

        need.setFulfilledQuantity(
            need.getFulfilledQuantity().add(quantity));

        if (need.getFulfilledQuantity().compareTo(
                need.getRequiredQuantity()) >= 0) {
            need.setStatus("FULFILLED");
        } else {
            need.setStatus("PARTIALLY_FULFILLED");
        }

        allocation.setAllocationStatus("CONFIRMED");

        offerRepository.save(offer);
        aidNeedRepository.save(need);

        return allocationRepository.save(allocation);
    }
}
