package com.sample.backend.repository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.Allocation;

@Repository
public interface AllocationRepository extends JpaRepository<Allocation, Long> {

    List<Allocation> findByAidNeedId(Long aidNeedId);

    List<Allocation> findByRequestItemId(Long requestItemId);

    @Query("SELECT COALESCE(SUM(a.confirmedQuantity), 0) FROM Allocation a WHERE a.aidNeedId = :aidNeedId AND a.allocationStatus <> 'CANCELLED'")
    BigDecimal sumConfirmedQuantityByAidNeedId(@Param("aidNeedId") Long aidNeedId);

    @Query("SELECT COALESCE(SUM(a.confirmedQuantity), 0) FROM Allocation a WHERE a.allocationStatus <> 'CANCELLED'")
    BigDecimal sumAllConfirmedQuantity();
}
