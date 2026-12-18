package com.sample.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.NgoResourceRequestItem;

@Repository
public interface NgoResourceRequestItemRepository extends JpaRepository<NgoResourceRequestItem, Long> {

    List<NgoResourceRequestItem> findByRequestId(Long requestId);

    List<NgoResourceRequestItem> findByResourceOfferId(Long resourceOfferId);
}
