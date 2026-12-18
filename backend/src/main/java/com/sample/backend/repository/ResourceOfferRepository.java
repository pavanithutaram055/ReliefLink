package com.sample.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.ResourceOffer;

import jakarta.persistence.LockModeType;

@Repository
public interface ResourceOfferRepository extends JpaRepository<ResourceOffer, Long> {

    List<ResourceOffer> findByNgoId(Long ngoId);

    List<ResourceOffer> findByAvailabilityStatus(String availabilityStatus);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM ResourceOffer r WHERE r.id = :id")
    Optional<ResourceOffer> findByIdForUpdate(@Param("id") Long id);
}
