package com.sample.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.AffectedArea;

@Repository
public interface AffectedAreaRepository extends JpaRepository<AffectedArea, Long> {

    List<AffectedArea> findByDisasterEventId(Long disasterEventId);

    List<AffectedArea> findByDistrictIgnoreCase(String district);
}
