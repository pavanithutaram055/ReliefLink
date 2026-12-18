package com.sample.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sample.backend.models.DispatchAssignment;

@Repository
public interface DispatchAssignmentRepository extends JpaRepository<DispatchAssignment, Long> {

    List<DispatchAssignment> findByDispatchTaskId(Long dispatchTaskId);

    List<DispatchAssignment> findByVolunteerId(Long volunteerId);
}
