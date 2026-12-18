package com.sample.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.sample.backend.models.ResourceOffer;

@Repository
public interface ResourceOfferRepository
        extends JpaRepository<ResourceOffer, Long> {
}