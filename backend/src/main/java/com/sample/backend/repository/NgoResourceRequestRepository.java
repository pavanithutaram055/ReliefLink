package com.sample.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.NgoResourceRequest;

@Repository
public interface NgoResourceRequestRepository extends JpaRepository<NgoResourceRequest, Long> {

    List<NgoResourceRequest> findByNgoId(Long ngoId);

    List<NgoResourceRequest> findByAidNeedId(Long aidNeedId);
}
