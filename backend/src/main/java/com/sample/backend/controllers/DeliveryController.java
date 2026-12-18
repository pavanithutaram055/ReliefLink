package com.sample.backend.controllers;

import com.sample.backend.models.*;
import com.sample.backend.repository.*;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/delivery")
public class DeliveryController {

    private final DeliveryPlanRepository planRepository;
    private final DispatchTaskRepository taskRepository;
    private final DispatchAssignmentRepository assignmentRepository;
    private final DeliveryProofRepository proofRepository;
    private final BeneficiaryDistributionRepository distributionRepository;

    public DeliveryController(
            DeliveryPlanRepository planRepository,
            DispatchTaskRepository taskRepository,
            DispatchAssignmentRepository assignmentRepository,
            DeliveryProofRepository proofRepository,
            BeneficiaryDistributionRepository distributionRepository) {

        this.planRepository = planRepository;
        this.taskRepository = taskRepository;
        this.assignmentRepository = assignmentRepository;
        this.proofRepository = proofRepository;
        this.distributionRepository = distributionRepository;
    }

    // Delivery Plans

    @GetMapping("/plans")
    public List<DeliveryPlan> getPlans() {
        return planRepository.findAll();
    }

    @PostMapping("/plans")
    public DeliveryPlan createPlan(@RequestBody DeliveryPlan plan) {
        return planRepository.save(plan);
    }

    // Dispatch Tasks

    @GetMapping("/tasks")
    public List<DispatchTask> getTasks() {
        return taskRepository.findAll();
    }

    @GetMapping("/tasks/{id}")
    public ResponseEntity<DispatchTask> getTask(@PathVariable Long id) {
        return taskRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/tasks")
    public DispatchTask createTask(@RequestBody DispatchTask task) {
        return taskRepository.save(task);
    }

    @PutMapping("/tasks/{id}/status")
    public ResponseEntity<DispatchTask> updateTaskStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return taskRepository.findById(id).map(task -> {
            task.setTaskStatus(status);
            return ResponseEntity.ok(taskRepository.save(task));
        }).orElse(ResponseEntity.notFound().build());
    }

    // Volunteer Assignments

    @GetMapping("/assignments")
    public List<DispatchAssignment> getAssignments() {
        return assignmentRepository.findAll();
    }

    @PostMapping("/assignments")
    public DispatchAssignment createAssignment(
            @RequestBody DispatchAssignment assignment) {
        return assignmentRepository.save(assignment);
    }

    @PutMapping("/assignments/{id}/status")
    public ResponseEntity<DispatchAssignment> updateAssignment(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String reason) {

        return assignmentRepository.findById(id).map(assignment -> {
            assignment.setAssignmentStatus(status);
            assignment.setDeclineReason(reason);

            return ResponseEntity.ok(
                    assignmentRepository.save(assignment));
        }).orElse(ResponseEntity.notFound().build());
    }

    // Delivery Proofs

    @GetMapping("/proofs")
    public List<DeliveryProof> getProofs() {
        return proofRepository.findAll();
    }

    @PostMapping("/proofs")
    public DeliveryProof submitProof(
            @RequestBody DeliveryProof proof) {
        return proofRepository.save(proof);
    }

    @PutMapping("/proofs/{id}/verify")
    public ResponseEntity<DeliveryProof> verifyProof(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam Long verifiedBy) {

        return proofRepository.findById(id).map(proof -> {
            proof.setVerificationStatus(status);
            proof.setVerifiedBy(verifiedBy);

            return ResponseEntity.ok(proofRepository.save(proof));
        }).orElse(ResponseEntity.notFound().build());
    }

    // Beneficiary Distributions

    @GetMapping("/distributions")
    public List<BeneficiaryDistribution> getDistributions() {
        return distributionRepository.findAll();
    }

    @PostMapping("/distributions")
    public BeneficiaryDistribution createDistribution(
            @RequestBody BeneficiaryDistribution distribution) {
        return distributionRepository.save(distribution);
    }
}
