package com.sample.backend.services;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.sample.backend.exception.BadRequestException;
import com.sample.backend.exception.ConflictException;
import com.sample.backend.exception.ForbiddenException;
import com.sample.backend.exception.ResourceNotFoundException;
import com.sample.backend.exception.UnprocessableEntityException;
import com.sample.backend.models.AidNeed;
import com.sample.backend.models.DeliveryPlan;
import com.sample.backend.models.DeliveryProof;
import com.sample.backend.models.DispatchAssignment;
import com.sample.backend.models.DispatchTask;
import com.sample.backend.models.User;
import com.sample.backend.models.VolunteerProfile;
import com.sample.backend.repository.AffectedAreaRepository;
import com.sample.backend.repository.AidNeedRepository;
import com.sample.backend.repository.DeliveryPlanRepository;
import com.sample.backend.repository.DeliveryProofRepository;
import com.sample.backend.repository.DispatchAssignmentRepository;
import com.sample.backend.repository.DispatchTaskRepository;
import com.sample.backend.repository.VolunteerProfileRepository;

@Service
public class DeliveryService {

    private static final Map<String, Set<String>> ALLOWED_TRANSITIONS = Map.of(
            "OFFERED", Set.of("ACCEPTED", "DECLINED"),
            "ASSIGNED", Set.of("ACCEPTED", "PICKED_UP", "IN_TRANSIT", "DECLINED"),
            "ACCEPTED", Set.of("PICKED_UP", "IN_TRANSIT", "DECLINED"),
            "PICKED_UP", Set.of("IN_TRANSIT", "DELIVERED"),
            "IN_TRANSIT", Set.of("DELIVERED"),
            "DELIVERED", Set.of("VERIFIED", "IN_TRANSIT"),
            "DECLINED", Set.of("OFFERED", "ACCEPTED"),
            "VERIFIED", Set.of()
    );

    private final DeliveryPlanRepository planRepository;
    private final DispatchTaskRepository taskRepository;
    private final DispatchAssignmentRepository assignmentRepository;
    private final DeliveryProofRepository proofRepository;
    private final VolunteerProfileRepository volunteerRepository;
    private final AffectedAreaRepository areaRepository;
    private final AidNeedRepository aidNeedRepository;
    private final FileStorageService fileStorageService;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public DeliveryService(
            DeliveryPlanRepository planRepository,
            DispatchTaskRepository taskRepository,
            DispatchAssignmentRepository assignmentRepository,
            DeliveryProofRepository proofRepository,
            VolunteerProfileRepository volunteerRepository,
            AffectedAreaRepository areaRepository,
            AidNeedRepository aidNeedRepository,
            FileStorageService fileStorageService,
            AuditService auditService,
            NotificationService notificationService) {
        this.planRepository = planRepository;
        this.taskRepository = taskRepository;
        this.assignmentRepository = assignmentRepository;
        this.proofRepository = proofRepository;
        this.volunteerRepository = volunteerRepository;
        this.areaRepository = areaRepository;
        this.aidNeedRepository = aidNeedRepository;
        this.fileStorageService = fileStorageService;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    public List<Map<String, Object>> getAllPlans() {
        return planRepository.findAll().stream().map(ApiMappers::deliveryPlan).toList();
    }

    @Transactional
    public Map<String, Object> createPlan(Map<String, Object> body, User coordinator) {
        Long areaId = lng(body, "affected_area_id", "affectedAreaId");
        if (areaId == null) {
            throw new BadRequestException("affected_area_id is required");
        }
        areaRepository.findById(areaId)
                .orElseThrow(() -> new ResourceNotFoundException("Affected area not found: " + areaId));
        DeliveryPlan plan = new DeliveryPlan();
        plan.setAffectedAreaId(areaId);
        plan.setCreatedBy(coordinator.getId());
        plan.setPlanStatus("PLANNED");
        DeliveryPlan saved = planRepository.save(plan);
        auditService.record(coordinator, "DELIVERY_PLAN_CREATED", "delivery_plans#" + saved.getId(),
                null, "PLANNED", "Delivery plan for affected_areas#" + areaId);
        return ApiMappers.deliveryPlan(saved);
    }

    public List<Map<String, Object>> getAllTasks(Long volunteerId, String status) {
        return taskRepository.findAll().stream()
                .filter(t -> volunteerId == null || volunteerId.equals(t.getVolunteerId()))
                .filter(t -> status == null || status.isBlank() || status.equalsIgnoreCase(t.getTaskStatus()))
                .map(ApiMappers::dispatchTask)
                .toList();
    }

    public Map<String, Object> getTaskById(Long id) {
        DispatchTask task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch task not found: " + id));
        return ApiMappers.dispatchTask(task);
    }

    @Transactional
    public Map<String, Object> createDispatch(Map<String, Object> body, User coordinator) {
        Long planId = lng(body, "delivery_plan_id", "deliveryPlanId");
        Long areaId = lng(body, "affected_area_id", "affectedAreaId");
        Long volunteerId = lng(body, "volunteer_id", "volunteerId");
        String pickup = str(body, "pickup_location", "pickupLocation");
        String destination = str(body, "destination");

        if (pickup == null || pickup.isBlank()) {
            throw new BadRequestException("pickup_location is required");
        }
        if (destination == null || destination.isBlank()) {
            throw new BadRequestException("destination is required");
        }

        if (planId == null) {
            if (areaId == null) {
                List<DeliveryPlan> existingPlans = planRepository.findAll();
                if (!existingPlans.isEmpty()) {
                    planId = existingPlans.get(0).getId();
                } else {
                    throw new BadRequestException("Either delivery_plan_id or affected_area_id is required");
                }
            } else {
                areaRepository.findById(areaId)
                        .orElseThrow(() -> new ResourceNotFoundException("Affected area not found: " + areaId));
                DeliveryPlan autoPlan = new DeliveryPlan();
                autoPlan.setAffectedAreaId(areaId);
                autoPlan.setCreatedBy(coordinator.getId());
                autoPlan.setPlanStatus("ACTIVE");
                planId = planRepository.save(autoPlan).getId();
            }
        } else {
            Long finalPlanId = planId;
            planRepository.findById(finalPlanId)
                    .orElseThrow(() -> new ResourceNotFoundException("Delivery plan not found: " + finalPlanId));
        }

        if (volunteerId != null) {
            volunteerRepository.findById(volunteerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Volunteer profile not found: " + volunteerId));
        }

        DispatchTask task = new DispatchTask();
        task.setDeliveryPlanId(planId);
        task.setVolunteerId(volunteerId);
        task.setPickupLocation(pickup.trim());
        task.setDestination(destination.trim());
        task.setTaskStatus("OFFERED");
        DispatchTask saved = taskRepository.save(task);

        DispatchAssignment savedAssign = null;
        if (volunteerId != null) {
            DispatchAssignment assign = new DispatchAssignment();
            assign.setDispatchTaskId(saved.getId());
            assign.setVolunteerId(volunteerId);
            assign.setAssignmentStatus("PENDING");
            savedAssign = assignmentRepository.save(assign);
        }

        auditService.record(coordinator, "DISPATCH_CREATED", "dispatch_tasks#" + saved.getId(),
                null, "OFFERED", "Pickup: " + saved.getPickupLocation() + " -> " + saved.getDestination());
        notificationService.notifyRoles(
                List.of("VOLUNTEER"),
                "DISPATCH_ASSIGNED",
                "New Dispatch Assignment — TASK-" + saved.getId(),
                "Pickup at " + saved.getPickupLocation() + " -> Deliver to " + saved.getDestination(),
                coordinator,
                saved.getId(),
                "TASK-" + saved.getId(),
                "/volunteer/tasks");

        Map<String, Object> result = new LinkedHashMap<>(ApiMappers.dispatchTask(saved));
        if (savedAssign != null) {
            result.put("assignment", ApiMappers.dispatchAssignment(savedAssign));
        }
        return result;
    }

    @Transactional
    public Map<String, Object> assignVolunteer(Long taskId, Long volunteerId, User coordinator) {
        if (volunteerId == null) {
            throw new BadRequestException("volunteer_id is required");
        }
        DispatchTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch task not found: " + taskId));
        if ("DELIVERED".equalsIgnoreCase(task.getTaskStatus()) || "VERIFIED".equalsIgnoreCase(task.getTaskStatus())) {
            throw new ConflictException("Cannot reassign an already delivered or verified dispatch task");
        }
        volunteerRepository.findById(volunteerId)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer profile not found: " + volunteerId));

        String oldStatus = task.getTaskStatus();
        task.setVolunteerId(volunteerId);
        task.setTaskStatus("OFFERED");
        DispatchTask savedTask = taskRepository.save(task);

        DispatchAssignment assign = new DispatchAssignment();
        assign.setDispatchTaskId(taskId);
        assign.setVolunteerId(volunteerId);
        assign.setAssignmentStatus("PENDING");
        DispatchAssignment savedAssign = assignmentRepository.save(assign);

        auditService.record(coordinator, "VOLUNTEER_ASSIGNED", "dispatch_tasks#" + taskId,
                oldStatus, "OFFERED", "Assigned volunteer_profiles#" + volunteerId);
        notificationService.notifyRoles(
                List.of("VOLUNTEER"),
                "DISPATCH_ASSIGNED",
                "Dispatch Task Assigned — TASK-" + taskId,
                "Assigned to pickup from " + task.getPickupLocation() + " to " + task.getDestination(),
                coordinator,
                taskId,
                "TASK-" + taskId,
                "/volunteer/tasks");

        Map<String, Object> out = new LinkedHashMap<>(ApiMappers.dispatchTask(savedTask));
        out.put("assignment", ApiMappers.dispatchAssignment(savedAssign));
        return out;
    }

    public List<Map<String, Object>> getAllAssignments() {
        return assignmentRepository.findAll().stream().map(ApiMappers::dispatchAssignment).toList();
    }

    @Transactional
    public Map<String, Object> respondToAssignment(Long assignmentId, String statusRaw, String declineReason, User actor) {
        DispatchAssignment assign = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch assignment not found: " + assignmentId));

        VolunteerProfile vp = volunteerRepository.findById(assign.getVolunteerId())
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer profile not found"));

        if (actor.getRole() == User.Role.VOLUNTEER && !vp.getUserId().equals(actor.getId())) {
            throw new ForbiddenException("You can only respond to your own dispatch assignments");
        }

        if (statusRaw == null || statusRaw.isBlank()) {
            throw new BadRequestException("assignment_status is required");
        }
        String status = statusRaw.trim().toUpperCase();
        if (!Set.of("ACCEPTED", "DECLINED").contains(status)) {
            throw new BadRequestException("assignment_status must be ACCEPTED or DECLINED");
        }
        if ("DECLINED".equals(status) && (declineReason == null || declineReason.isBlank())) {
            throw new BadRequestException("decline_reason is required when declining an assignment");
        }

        DispatchTask task = taskRepository.findById(assign.getDispatchTaskId())
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch task not found"));

        String oldTaskStatus = task.getTaskStatus();
        assign.setAssignmentStatus(status);
        assign.setDeclineReason("DECLINED".equals(status) ? declineReason.trim() : null);
        assignmentRepository.save(assign);

        if ("ACCEPTED".equals(status)) {
            task.setVolunteerId(vp.getId());
            task.setTaskStatus("ACCEPTED");
            vp.setAvailability("ON_TASK");
        } else {
            task.setTaskStatus("DECLINED");
            vp.setAvailability("AVAILABLE");
        }
        taskRepository.save(task);
        volunteerRepository.save(vp);

        auditService.record(actor, "ASSIGNMENT_" + status, "dispatch_tasks#" + task.getId(),
                oldTaskStatus, task.getTaskStatus(),
                "DECLINED".equals(status) ? declineReason : "Volunteer accepted assignment");
        notificationService.notifyRoles(
                List.of("COORDINATOR", "NGO"),
                "TASK_" + status,
                "Task #" + task.getId() + " " + status + " by " + actor.getFullName(),
                "DECLINED".equals(status) ? "Reason: " + declineReason : "Volunteer accepted dispatch task.",
                actor,
                task.getId(),
                "TASK-" + task.getId(),
                "/coordinator/dispatch");

        return ApiMappers.dispatchAssignment(assign);
    }

    @Transactional
    public Map<String, Object> updateDispatchStatus(Long taskId, String nextStatusRaw, String reason, User actor) {
        if (nextStatusRaw == null || nextStatusRaw.isBlank()) {
            throw new BadRequestException("status / task_status is required");
        }
        DispatchTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch task not found: " + taskId));

        String current = task.getTaskStatus() != null ? task.getTaskStatus().toUpperCase() : "OFFERED";
        String next = nextStatusRaw.trim().toUpperCase();

        // Ownership check for volunteers
        if (actor.getRole() == User.Role.VOLUNTEER) {
            VolunteerProfile vp = volunteerRepository.findByUserId(actor.getId())
                    .orElseThrow(() -> new ForbiddenException("Volunteer profile not found"));
            if (task.getVolunteerId() == null || !task.getVolunteerId().equals(vp.getId())) {
                throw new ForbiddenException("You are not assigned to this dispatch task");
            }
            if ("VERIFIED".equals(next)) {
                throw new ForbiddenException("Volunteers cannot self-verify deliveries");
            }
        }

        Set<String> allowed = ALLOWED_TRANSITIONS.getOrDefault(current, Set.of());
        if (!allowed.contains(next)) {
            throw new UnprocessableEntityException(
                    "Invalid dispatch status transition from " + current + " to " + next);
        }

        if ("DECLINED".equals(next) && (reason == null || reason.isBlank())) {
            throw new BadRequestException("decline_reason is required when declining a task");
        }

        task.setTaskStatus(next);
        DispatchTask saved = taskRepository.save(task);

        if (task.getVolunteerId() != null) {
            volunteerRepository.findById(task.getVolunteerId()).ifPresent(vp -> {
                if (Set.of("ACCEPTED", "PICKED_UP", "IN_TRANSIT").contains(next)) {
                    vp.setAvailability("ON_TASK");
                } else if (Set.of("DECLINED", "DELIVERED", "VERIFIED").contains(next)) {
                    vp.setAvailability("AVAILABLE");
                }
                volunteerRepository.save(vp);
            });

            if (Set.of("ACCEPTED", "DECLINED").contains(next)) {
                List<DispatchAssignment> assigns = assignmentRepository.findByDispatchTaskId(taskId);
                if (!assigns.isEmpty()) {
                    DispatchAssignment latest = assigns.get(assigns.size() - 1);
                    latest.setAssignmentStatus(next);
                    if ("DECLINED".equals(next)) latest.setDeclineReason(reason);
                    assignmentRepository.save(latest);
                }
            }
        }

        auditService.record(actor, "DISPATCH_STATUS_" + next, "dispatch_tasks#" + taskId,
                current, next, reason != null ? reason : "Status transitioned to " + next);
        return ApiMappers.dispatchTask(saved);
    }

    public List<Map<String, Object>> getAllProofs() {
        return proofRepository.findAll().stream().map(ApiMappers::deliveryProof).toList();
    }

    @Transactional
    public Map<String, Object> confirmDelivery(
            Long taskId,
            BigDecimal quantityDelivered,
            String acknowledgementDetails,
            MultipartFile file,
            String imagePathFallback,
            Long aidNeedIdOptional,
            User actor) {

        DispatchTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch task not found: " + taskId));

        if (actor.getRole() == User.Role.VOLUNTEER) {
            VolunteerProfile vp = volunteerRepository.findByUserId(actor.getId())
                    .orElseThrow(() -> new ForbiddenException("Volunteer profile not found"));
            if (task.getVolunteerId() == null || !task.getVolunteerId().equals(vp.getId())) {
                throw new ForbiddenException("Only the assigned volunteer can confirm delivery for this task");
            }
        }

        String currentStatus = task.getTaskStatus() != null ? task.getTaskStatus().toUpperCase() : "OFFERED";
        // Prevent duplicate delivery confirmation
        if ("DELIVERED".equals(currentStatus) || "VERIFIED".equals(currentStatus)
                || proofRepository.existsByDispatchTaskIdAndVerificationStatusIn(taskId, List.of("PENDING", "VERIFIED"))) {
            throw new ConflictException("Delivery has already been confirmed for dispatch task #" + taskId);
        }

        if (!Set.of("ACCEPTED", "PICKED_UP", "IN_TRANSIT").contains(currentStatus)) {
            throw new UnprocessableEntityException(
                    "Cannot confirm delivery when dispatch task is in status " + currentStatus
                            + ". Task must be ACCEPTED, PICKED_UP, or IN_TRANSIT first.");
        }

        if (quantityDelivered == null || quantityDelivered.signum() <= 0) {
            throw new UnprocessableEntityException("quantity_delivered must be greater than zero");
        }
        if (acknowledgementDetails == null || acknowledgementDetails.isBlank()) {
            throw new BadRequestException("acknowledgement_details is required");
        }

        String storedPath = imagePathFallback;
        if (file != null && !file.isEmpty()) {
            storedPath = fileStorageService.storeFile(file, "delivery-proofs").relativePath();
        }

        DeliveryProof proof = new DeliveryProof();
        proof.setDispatchTaskId(taskId);
        proof.setImagePath(storedPath != null ? storedPath : "/uploads/delivery-proofs/acknowledged");
        proof.setQuantityDelivered(quantityDelivered);
        proof.setAcknowledgementDetails(acknowledgementDetails.trim());
        proof.setVerificationStatus("PENDING");
        proof.setDeliveredAt(LocalDateTime.now());
        DeliveryProof savedProof = proofRepository.save(proof);

        task.setTaskStatus("DELIVERED");
        taskRepository.save(task);

        if (task.getVolunteerId() != null) {
            volunteerRepository.findById(task.getVolunteerId()).ifPresent(vp -> {
                vp.setAvailability("AVAILABLE");
                volunteerRepository.save(vp);
            });
        }

        auditService.record(actor, "DELIVERY_CONFIRMED", "dispatch_tasks#" + taskId,
                currentStatus, "DELIVERED",
                "Delivered " + quantityDelivered + " units; proof#" + savedProof.getId() + " awaiting coordinator verification");
        notificationService.notifyRoles(
                List.of("COORDINATOR", "NGO", "ADMIN"),
                "DELIVERY_PROOF",
                "Delivery Proof Submitted — TASK-" + taskId,
                actor.getFullName() + " confirmed delivery of " + quantityDelivered + " units to " + task.getDestination(),
                actor,
                taskId,
                "TASK-" + taskId,
                "/coordinator/dispatch");

        Map<String, Object> result = new LinkedHashMap<>(ApiMappers.deliveryProof(savedProof));
        result.put("task_status", task.getTaskStatus());
        return result;
    }

    @Transactional
    public Map<String, Object> verifyDeliveryProof(Long proofId, String statusRaw, Long aidNeedIdOptional, User coordinator) {
        DeliveryProof proof = proofRepository.findById(proofId)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery proof not found: " + proofId));
        if (statusRaw == null || statusRaw.isBlank()) {
            throw new BadRequestException("verification_status is required");
        }
        String status = statusRaw.trim().toUpperCase();
        if (!Set.of("VERIFIED", "REJECTED", "CORRECTION_REQUESTED").contains(status)) {
            throw new BadRequestException("Invalid verification_status. Allowed: VERIFIED, REJECTED, CORRECTION_REQUESTED");
        }
        if ("VERIFIED".equalsIgnoreCase(proof.getVerificationStatus())) {
            throw new ConflictException("Delivery proof #" + proofId + " is already verified");
        }

        String oldStatus = proof.getVerificationStatus();
        proof.setVerificationStatus(status);
        proof.setVerifiedBy(coordinator.getId());
        DeliveryProof savedProof = proofRepository.save(proof);

        DispatchTask task = taskRepository.findById(proof.getDispatchTaskId())
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch task not found"));

        if ("VERIFIED".equals(status)) {
            task.setTaskStatus("VERIFIED");
            taskRepository.save(task);

            // Now — and ONLY now — update actual AidNeed fulfillment!
            updateNeedFulfillmentOnVerifiedDelivery(task, proof.getQuantityDelivered(), aidNeedIdOptional);
        } else {
            task.setTaskStatus("IN_TRANSIT");
            taskRepository.save(task);
        }

        auditService.record(coordinator, "DELIVERY_PROOF_" + status, "delivery_proofs#" + proofId,
                oldStatus, status, "Task#" + task.getId() + " qty=" + proof.getQuantityDelivered());
        notificationService.notifyRoles(
                List.of("VOLUNTEER", "NGO", "ADMIN"),
                "PROOF_" + status,
                "Delivery Proof #" + proofId + " — " + status,
                coordinator.getFullName() + " marked delivery proof for TASK-" + task.getId() + " as " + status,
                coordinator,
                task.getId(),
                "TASK-" + task.getId(),
                "/volunteer/tasks");

        return ApiMappers.deliveryProof(savedProof);
    }

    private void updateNeedFulfillmentOnVerifiedDelivery(DispatchTask task, BigDecimal deliveredQty, Long aidNeedIdOptional) {
        if (deliveredQty == null || deliveredQty.signum() <= 0) return;

        AidNeed targetNeed = null;
        if (aidNeedIdOptional != null) {
            targetNeed = aidNeedRepository.findByIdForUpdate(aidNeedIdOptional).orElse(null);
        }
        if (targetNeed == null) {
            DeliveryPlan plan = planRepository.findById(task.getDeliveryPlanId()).orElse(null);
            if (plan != null) {
                List<AidNeed> areaNeeds = aidNeedRepository.findByAffectedAreaId(plan.getAffectedAreaId());
                targetNeed = areaNeeds.stream()
                        .filter(n -> !"FULFILLED".equalsIgnoreCase(n.getStatus()))
                        .findFirst()
                        .orElse(null);
            }
        }
        if (targetNeed != null) {
            BigDecimal currentFulfilled = targetNeed.getFulfilledQuantity() != null
                    ? targetNeed.getFulfilledQuantity() : BigDecimal.ZERO;
            BigDecimal nextFulfilled = currentFulfilled.add(deliveredQty);
            targetNeed.setFulfilledQuantity(nextFulfilled);
            if (nextFulfilled.compareTo(targetNeed.getRequiredQuantity()) >= 0) {
                targetNeed.setStatus("FULFILLED");
            } else {
                targetNeed.setStatus("PARTIALLY_FULFILLED");
            }
            aidNeedRepository.save(targetNeed);
        }
    }

    private String str(Map<String, Object> map, String... keys) {
        for (String k : keys) {
            Object v = map.get(k);
            if (v != null && !v.toString().isBlank()) return v.toString();
        }
        return null;
    }

    private Long lng(Map<String, Object> map, String... keys) {
        String s = str(map, keys);
        return s != null ? Long.valueOf(s) : null;
    }
}
