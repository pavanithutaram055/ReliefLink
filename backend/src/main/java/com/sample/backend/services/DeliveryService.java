
package com.sample.backend.services;

import java.util.List;

import org.springframework.stereotype.Service;

import com.sample.backend.models.DeliveryPlan;
import com.sample.backend.models.DispatchTask;
import com.sample.backend.models.DispatchAssignment;
import com.sample.backend.models.DeliveryProof;

import com.sample.backend.repository.DeliveryPlanRepository;
import com.sample.backend.repository.DispatchTaskRepository;
import com.sample.backend.repository.DispatchAssignmentRepository;
import com.sample.backend.repository.DeliveryProofRepository;

@Service
public class DeliveryService {

    private final DeliveryPlanRepository planRepository;
    private final DispatchTaskRepository taskRepository;
    private final DispatchAssignmentRepository assignmentRepository;
    private final DeliveryProofRepository proofRepository;

    public DeliveryService(
            DeliveryPlanRepository planRepository,
            DispatchTaskRepository taskRepository,
            DispatchAssignmentRepository assignmentRepository,
            DeliveryProofRepository proofRepository) {

        this.planRepository = planRepository;
        this.taskRepository = taskRepository;
        this.assignmentRepository = assignmentRepository;
        this.proofRepository = proofRepository;
    }

    public List<DeliveryPlan> getAllPlans() {
        return planRepository.findAll();
    }

    public DeliveryPlan createPlan(DeliveryPlan plan) {
        plan.setPlanStatus("PLANNED");
        return planRepository.save(plan);
    }

    public List<DispatchTask> getAllTasks() {
        return taskRepository.findAll();
    }

    public DispatchTask createTask(DispatchTask task) {
        task.setTaskStatus("OFFERED");
        return taskRepository.save(task);
    }

    public DispatchTask assignTask(Long taskId, Long volunteerId) {

        DispatchTask task = taskRepository.findById(taskId)
                .orElseThrow(() ->
                    new IllegalArgumentException("Dispatch task not found"));

        task.setVolunteerId(volunteerId);
        task.setTaskStatus("ASSIGNED");

        return taskRepository.save(task);
    }

    public DispatchAssignment createAssignment(
            DispatchAssignment assignment) {

        assignment.setAssignmentStatus("PENDING");
        return assignmentRepository.save(assignment);
    }

    public DispatchAssignment updateAssignment(
            Long id, String status, String declineReason) {

        DispatchAssignment assignment =
                assignmentRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException(
                        "Dispatch assignment not found"));

        assignment.setAssignmentStatus(status);
        assignment.setDeclineReason(declineReason);

        if ("ACCEPTED".equalsIgnoreCase(status)) {
            DispatchTask task = taskRepository.findById(
                    assignment.getDispatchTaskId())
                    .orElseThrow(() ->
                        new IllegalArgumentException(
                            "Dispatch task not found"));

            task.setVolunteerId(assignment.getVolunteerId());
            task.setTaskStatus("ASSIGNED");
            taskRepository.save(task);
        }

        return assignmentRepository.save(assignment);
    }

    public List<DeliveryProof> getAllProofs() {
        return proofRepository.findAll();
    }

    public DeliveryProof createProof(DeliveryProof proof) {
        proof.setVerificationStatus("PENDING");
        return proofRepository.save(proof);
    }

    public DeliveryProof verifyProof(
            Long id, String status, Long verifiedBy) {

        DeliveryProof proof = proofRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException("Delivery proof not found"));

        proof.setVerificationStatus(status);
        proof.setVerifiedBy(verifiedBy);

        return proofRepository.save(proof);
    }
}
