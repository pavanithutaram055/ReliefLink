package com.sample.backend.services;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;

import com.sample.backend.models.*;

/**
 * Centralized snake_case response mappers aligned with database/schema.sql and frontend/API_INTEGRATION_CONTRACT.md.
 * Never includes sensitive credentials (password hashes) and enforces role-based PII redaction.
 */
public final class ApiMappers {

    private ApiMappers() {}

    public static Map<String, Object> user(User u) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", u.getId());
        m.put("full_name", u.getFullName());
        m.put("email", u.getEmail());
        m.put("phone", u.getPhone());
        m.put("role", u.getRole() != null ? u.getRole().name() : null);
        m.put("account_status", u.getAccountStatus() != null ? u.getAccountStatus().name() : null);
        m.put("created_at", u.getCreatedAt() != null ? u.getCreatedAt().toString() : null);
        return m;
    }

    public static Map<String, Object> volunteerProfile(VolunteerProfile v, User u) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", v.getId());
        m.put("user_id", v.getUserId());
        m.put("availability", v.getAvailability());
        m.put("skills", v.getSkills());
        m.put("vehicle_type", v.getVehicleType());
        m.put("max_capacity", v.getMaxCapacity());
        if (u != null) {
            m.put("full_name", u.getFullName());
            m.put("email", u.getEmail());
            m.put("phone", u.getPhone());
            m.put("account_status", u.getAccountStatus() != null ? u.getAccountStatus().name() : null);
        }
        return m;
    }

    public static Map<String, Object> coordinatorProfile(CoordinatorProfile c, User u) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", c.getId());
        m.put("user_id", c.getUserId());
        m.put("assigned_district", c.getAssignedDistrict());
        if (u != null) {
            m.put("full_name", u.getFullName());
            m.put("email", u.getEmail());
            m.put("phone", u.getPhone());
            m.put("account_status", u.getAccountStatus() != null ? u.getAccountStatus().name() : null);
        }
        return m;
    }

    public static Map<String, Object> partnerOrganization(PartnerOrganization p, User u) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("user_id", p.getUserId());
        m.put("organization_name", p.getOrganizationName());
        m.put("registration_number", p.getRegistrationNumber());
        m.put("address", p.getAddress());
        m.put("verification_status", p.getVerificationStatus());
        if (u != null) {
            m.put("contact_name", u.getFullName());
            m.put("email", u.getEmail());
            m.put("phone", u.getPhone());
        }
        return m;
    }

    public static Map<String, Object> verificationRecord(VerificationRecord r) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", r.getId());
        m.put("user_id", r.getUserId());
        m.put("verified_by", r.getVerifiedBy());
        m.put("verification_type", r.getVerificationType());
        m.put("status", r.getStatus());
        m.put("remarks", r.getRemarks());
        m.put("verified_at", r.getVerifiedAt() != null ? r.getVerifiedAt().toString() : null);
        return m;
    }

    public static Map<String, Object> disasterEvent(DisasterEvent d) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", d.getId());
        m.put("disaster_name", d.getDisasterName());
        m.put("disaster_type", d.getDisasterType());
        m.put("start_date", d.getStartDate() != null ? d.getStartDate().toString() : null);
        m.put("end_date", d.getEndDate() != null ? d.getEndDate().toString() : null);
        m.put("status", d.getStatus());
        return m;
    }

    public static Map<String, Object> affectedArea(AffectedArea a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.getId());
        m.put("disaster_event_id", a.getDisasterEventId());
        m.put("area_name", a.getAreaName());
        m.put("district", a.getDistrict());
        m.put("state", a.getState());
        m.put("latitude", a.getLatitude());
        m.put("longitude", a.getLongitude());
        m.put("severity_level", a.getSeverityLevel());
        m.put("verification_status", a.getVerificationStatus());
        return m;
    }

    public static Map<String, Object> needReport(NeedReport r, User viewer) {
        boolean canSeePrecise = viewer != null && (
                viewer.getRole() == User.Role.ADMIN
                        || viewer.getRole() == User.Role.COORDINATOR
                        || viewer.getId().equals(r.getReporterId()));

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", r.getId());
        m.put("report_code", r.getReportCode());
        m.put("reporter_id", r.getReporterId());
        m.put("affected_area_id", r.getAffectedAreaId());
        m.put("disaster_event_id", r.getDisasterEventId());
        m.put("description", r.getDescription());
        m.put("estimated_families", r.getEstimatedFamilies());
        m.put("address", canSeePrecise ? r.getAddress() : redactAddress(r.getAddress()));
        m.put("latitude", canSeePrecise ? r.getLatitude() : roundCoordinate(r.getLatitude()));
        m.put("longitude", canSeePrecise ? r.getLongitude() : roundCoordinate(r.getLongitude()));
        m.put("report_status", r.getReportStatus());
        m.put("reported_at", r.getReportedAt() != null ? r.getReportedAt().toString() : null);
        return m;
    }

    private static String redactAddress(String addr) {
        if (addr == null || addr.isBlank()) return "Redacted Area";
        int idx = addr.lastIndexOf(',');
        return idx > 0 ? "Protected Sector," + addr.substring(idx + 1) : "Protected Area (Coordinates Approximate)";
    }

    private static BigDecimal roundCoordinate(BigDecimal coord) {
        return coord == null ? null : coord.setScale(2, java.math.RoundingMode.HALF_UP);
    }

    public static Map<String, Object> reportEvidence(ReportEvidence e) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", e.getId());
        m.put("report_id", e.getReportId());
        m.put("image_path", e.getImagePath());
        m.put("sha256_hash", e.getSha256Hash());
        m.put("perceptual_hash", e.getPerceptualHash());
        m.put("capture_date", e.getCaptureDate() != null ? e.getCaptureDate().toString() : null);
        m.put("uploaded_at", e.getUploadedAt() != null ? e.getUploadedAt().toString() : null);
        m.put("gps_latitude", e.getGpsLatitude());
        m.put("gps_longitude", e.getGpsLongitude());
        m.put("verification_status", e.getVerificationStatus());
        return m;
    }

    public static Map<String, Object> reportMatch(ReportMatch rm) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", rm.getId());
        m.put("report_id", rm.getReportId());
        m.put("matched_report_id", rm.getMatchedReportId());
        m.put("similarity_score", rm.getSimilarityScore());
        m.put("match_reason", rm.getMatchReason());
        m.put("review_status", rm.getReviewStatus());
        m.put("reviewed_by", rm.getReviewedBy());
        return m;
    }

    public static Map<String, Object> reportVerification(ReportVerification rv) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", rv.getId());
        m.put("report_id", rv.getReportId());
        m.put("coordinator_id", rv.getCoordinatorId());
        m.put("decision", rv.getDecision());
        m.put("remarks", rv.getRemarks());
        m.put("verified_at", rv.getVerifiedAt() != null ? rv.getVerifiedAt().toString() : null);
        return m;
    }

    public static Map<String, Object> severityAssessment(SeverityAssessment s) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", s.getId());
        m.put("affected_area_id", s.getAffectedAreaId());
        m.put("life_threat_score", s.getLifeThreatScore());
        m.put("food_water_score", s.getFoodWaterScore());
        m.put("families_score", s.getFamiliesScore());
        m.put("medical_shelter_score", s.getMedicalShelterScore());
        m.put("accessibility_score", s.getAccessibilityScore());
        m.put("time_sensitivity_score", s.getTimeSensitivityScore());
        m.put("total_score", s.getTotalScore());
        m.put("severity_level", s.getSeverityLevel());
        m.put("coordinator_override", s.getCoordinatorOverride());
        m.put("override_reason", s.getOverrideReason());
        m.put("assessed_by", s.getAssessedBy());
        m.put("assessed_at", s.getAssessedAt() != null ? s.getAssessedAt().toString() : null);
        return m;
    }

    public static Map<String, Object> weatherObservation(WeatherObservation w) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", w.getId());
        m.put("affected_area_id", w.getAffectedAreaId());
        m.put("source", w.getSource());
        m.put("district", w.getDistrict());
        m.put("warning_type", w.getWarningType());
        m.put("warning_level", w.getWarningLevel());
        m.put("issued_at", w.getIssuedAt() != null ? w.getIssuedAt().toString() : null);
        m.put("valid_until", w.getValidUntil() != null ? w.getValidUntil().toString() : null);
        m.put("source_url", w.getSourceUrl());
        m.put("review_notes", w.getReviewNotes());
        m.put("reviewed_by", w.getReviewedBy());
        return m;
    }

    public static Map<String, Object> aidNeed(AidNeed n, BigDecimal allocatedQty) {
        BigDecimal req = n.getRequiredQuantity() != null ? n.getRequiredQuantity() : BigDecimal.ZERO;
        BigDecimal ful = n.getFulfilledQuantity() != null ? n.getFulfilledQuantity() : BigDecimal.ZERO;
        BigDecimal alloc = allocatedQty != null ? allocatedQty : BigDecimal.ZERO;
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", n.getId());
        m.put("affected_area_id", n.getAffectedAreaId());
        m.put("resource_name", n.getResourceName());
        m.put("required_quantity", req);
        m.put("allocated_quantity", alloc);
        m.put("fulfilled_quantity", ful);
        m.put("remaining_quantity", req.subtract(alloc).max(BigDecimal.ZERO));
        m.put("unit", n.getUnit());
        m.put("priority", n.getPriority());
        m.put("status", n.getStatus());
        return m;
    }

    public static Map<String, Object> resourceOffer(ResourceOffer o) {
        BigDecimal total = o.getTotalQuantity() != null ? o.getTotalQuantity() : BigDecimal.ZERO;
        BigDecimal reserved = o.getReservedQuantity() != null ? o.getReservedQuantity() : BigDecimal.ZERO;
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", o.getId());
        m.put("ngo_id", o.getNgoId());
        m.put("resource_name", o.getResourceName());
        m.put("total_quantity", total);
        m.put("reserved_quantity", reserved);
        m.put("available_quantity", total.subtract(reserved).max(BigDecimal.ZERO));
        m.put("unit", o.getUnit());
        m.put("expiry_date", o.getExpiryDate() != null ? o.getExpiryDate().toString() : null);
        m.put("availability_status", o.getAvailabilityStatus());
        return m;
    }

    public static Map<String, Object> ngoResourceRequest(NgoResourceRequest r) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", r.getId());
        m.put("aid_need_id", r.getAidNeedId());
        m.put("ngo_id", r.getNgoId());
        m.put("requested_by", r.getRequestedBy());
        m.put("response_status", r.getResponseStatus());
        m.put("coordinator_decision", r.getCoordinatorDecision());
        m.put("requested_at", r.getRequestedAt() != null ? r.getRequestedAt().toString() : null);
        return m;
    }

    public static Map<String, Object> ngoResourceRequestItem(NgoResourceRequestItem i) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", i.getId());
        m.put("request_id", i.getRequestId());
        m.put("resource_offer_id", i.getResourceOfferId());
        m.put("requested_quantity", i.getRequestedQuantity());
        m.put("offered_quantity", i.getOfferedQuantity());
        return m;
    }

    public static Map<String, Object> allocation(Allocation a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.getId());
        m.put("aid_need_id", a.getAidNeedId());
        m.put("request_item_id", a.getRequestItemId());
        m.put("confirmed_quantity", a.getConfirmedQuantity());
        m.put("allocation_status", a.getAllocationStatus());
        return m;
    }

    public static Map<String, Object> deliveryPlan(DeliveryPlan p) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("affected_area_id", p.getAffectedAreaId());
        m.put("created_by", p.getCreatedBy());
        m.put("plan_status", p.getPlanStatus());
        m.put("created_at", p.getCreatedAt() != null ? p.getCreatedAt().toString() : null);
        return m;
    }

    public static Map<String, Object> dispatchTask(DispatchTask t) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", t.getId());
        m.put("delivery_plan_id", t.getDeliveryPlanId());
        m.put("volunteer_id", t.getVolunteerId());
        m.put("pickup_location", t.getPickupLocation());
        m.put("destination", t.getDestination());
        m.put("task_status", t.getTaskStatus());
        m.put("assigned_at", t.getAssignedAt() != null ? t.getAssignedAt().toString() : null);
        return m;
    }

    public static Map<String, Object> dispatchAssignment(DispatchAssignment a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.getId());
        m.put("dispatch_task_id", a.getDispatchTaskId());
        m.put("volunteer_id", a.getVolunteerId());
        m.put("assignment_status", a.getAssignmentStatus());
        m.put("decline_reason", a.getDeclineReason());
        m.put("assigned_at", a.getAssignedAt() != null ? a.getAssignedAt().toString() : null);
        return m;
    }

    public static Map<String, Object> deliveryProof(DeliveryProof p) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("dispatch_task_id", p.getDispatchTaskId());
        m.put("image_path", p.getImagePath());
        m.put("quantity_delivered", p.getQuantityDelivered());
        m.put("acknowledgement_details", p.getAcknowledgementDetails());
        m.put("verification_status", p.getVerificationStatus());
        m.put("verified_by", p.getVerifiedBy());
        m.put("delivered_at", p.getDeliveredAt() != null ? p.getDeliveredAt().toString() : null);
        return m;
    }

    public static Map<String, Object> beneficiary(Beneficiary b, User viewer) {
        boolean canViewContact = viewer != null &&
                (viewer.getRole() == User.Role.ADMIN || viewer.getRole() == User.Role.COORDINATOR);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", b.getId());
        m.put("beneficiary_code", b.getBeneficiaryCode());
        m.put("household_name", canViewContact ? b.getHouseholdName() : "Protected Household");
        m.put("household_size", b.getHouseholdSize());
        m.put("village", b.getVillage());
        m.put("contact_number", canViewContact ? b.getContactNumber() : null);
        return m;
    }

    public static Map<String, Object> beneficiaryDistribution(BeneficiaryDistribution d) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", d.getId());
        m.put("beneficiary_id", d.getBeneficiaryId());
        m.put("disaster_event_id", d.getDisasterEventId());
        m.put("affected_area_id", d.getAffectedAreaId());
        m.put("dispatch_task_id", d.getDispatchTaskId());
        m.put("resource_type", d.getResourceType());
        m.put("quantity", d.getQuantity());
        m.put("unit", d.getUnit());
        m.put("verification_status", d.getVerificationStatus());
        m.put("approved_by", d.getApprovedBy());
        m.put("delivered_at", d.getDeliveredAt() != null ? d.getDeliveredAt().toString() : null);
        m.put("remarks", d.getRemarks());
        return m;
    }
}
