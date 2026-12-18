package com.sample.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.DeliveryPlan;

@Repository
public interface DeliveryPlanRepository extends JpaRepository<DeliveryPlan, Long> {

    List<DeliveryPlan> findByAffectedAreaId(Long affectedAreaId);
}
