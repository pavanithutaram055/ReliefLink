package com.sample.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.DispatchTask;

@Repository
public interface DispatchTaskRepository extends JpaRepository<DispatchTask, Long> {

    List<DispatchTask> findByDeliveryPlanId(Long deliveryPlanId);

    List<DispatchTask> findByVolunteerId(Long volunteerId);

    List<DispatchTask> findByTaskStatus(String taskStatus);
}
