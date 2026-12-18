import { createContext, useContext, useState } from 'react'
import { IS_DEV_MOCK_MODE, computeSeverityLevel } from '../utils/constants'
import { generateReportCode } from '../utils/formatters'
import {
  MOCK_USERS,
  MOCK_VOLUNTEER_PROFILES,
  MOCK_COORDINATOR_PROFILES,
  MOCK_PARTNER_ORGANIZATIONS,
  MOCK_VERIFICATION_RECORDS,
  MOCK_DISASTER_EVENTS,
  MOCK_AFFECTED_AREAS,
  MOCK_WEATHER_OBSERVATIONS,
  MOCK_SEVERITY_ASSESSMENTS,
  MOCK_IMD_PREVIEW_BUNDLE,
  MOCK_NEED_REPORTS,
  MOCK_REPORT_EVIDENCE,
  MOCK_REPORT_MATCHES,
  MOCK_REPORT_VERIFICATIONS,
  MOCK_AID_NEEDS,
  MOCK_RESOURCE_OFFERS,
  MOCK_NGO_RESOURCE_REQUESTS,
  MOCK_NGO_RESOURCE_REQUEST_ITEMS,
  MOCK_ALLOCATIONS,
  MOCK_DELIVERY_PLANS,
  MOCK_DISPATCH_TASKS,
  MOCK_DISPATCH_ASSIGNMENTS,
  MOCK_DELIVERY_PROOFS,
  MOCK_BENEFICIARIES,
  MOCK_BENEFICIARY_DISTRIBUTIONS,
  MOCK_AUDIT_LOGS,
  MOCK_DISCREPANCIES,
  MOCK_REPORT_MESSAGES,
  MOCK_NGO_MESSAGES,
  MOCK_DELIVERY_MESSAGES,
  MOCK_ADMIN_ANNOUNCEMENTS,
} from '../mock'

const PreviewDataContext = createContext(null)

/**
 * Holds operational datasets in memory during Development Preview Mode (VITE_USE_MOCK_DATA=true).
 * When VITE_USE_MOCK_DATA=false, initializes empty arrays so mock data is NEVER mixed with live API data.
 */
export function PreviewDataProvider({ children }) {
  const [users, setUsers] = useState(() => (IS_DEV_MOCK_MODE ? MOCK_USERS : []))
  const [volunteerProfiles, setVolunteerProfiles] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_VOLUNTEER_PROFILES : []
  )
  const [coordinatorProfiles] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_COORDINATOR_PROFILES : []
  )
  const [partnerOrganizations, setPartnerOrganizations] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_PARTNER_ORGANIZATIONS : []
  )
  const [verificationRecords, setVerificationRecords] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_VERIFICATION_RECORDS : []
  )
  const [disasterEvents, setDisasterEvents] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_DISASTER_EVENTS : []
  )
  const [affectedAreas, setAffectedAreas] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_AFFECTED_AREAS : []
  )
  const [weatherObservations, setWeatherObservations] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_WEATHER_OBSERVATIONS : []
  )
  const [severityAssessments, setSeverityAssessments] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_SEVERITY_ASSESSMENTS : []
  )
  const [needReports, setNeedReports] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_NEED_REPORTS : []
  )
  const [reportEvidence, setReportEvidence] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_REPORT_EVIDENCE : []
  )
  const [reportMatches, setReportMatches] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_REPORT_MATCHES : []
  )
  const [reportVerifications, setReportVerifications] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_REPORT_VERIFICATIONS : []
  )
  const [aidNeeds, setAidNeeds] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_AID_NEEDS : []
  )
  const [resourceOffers, setResourceOffers] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_RESOURCE_OFFERS : []
  )
  const [ngoResourceRequests, setNgoResourceRequests] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_NGO_RESOURCE_REQUESTS : []
  )
  const [ngoResourceRequestItems, setNgoResourceRequestItems] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_NGO_RESOURCE_REQUEST_ITEMS : []
  )
  const [allocations, setAllocations] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_ALLOCATIONS : []
  )
  const [deliveryPlans] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_DELIVERY_PLANS : []
  )
  const [dispatchTasks, setDispatchTasks] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_DISPATCH_TASKS : []
  )
  const [dispatchAssignments, setDispatchAssignments] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_DISPATCH_ASSIGNMENTS : []
  )
  const [deliveryProofs, setDeliveryProofs] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_DELIVERY_PROOFS : []
  )
  const [beneficiaries] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_BENEFICIARIES : []
  )
  const [beneficiaryDistributions, setBeneficiaryDistributions] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_BENEFICIARY_DISTRIBUTIONS : []
  )
  const [auditLogs, setAuditLogs] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_AUDIT_LOGS : []
  )
  const [discrepancies, setDiscrepancies] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_DISCREPANCIES : []
  )
  const [reportMessages, setReportMessages] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_REPORT_MESSAGES : []
  )
  const [ngoMessages, setNgoMessages] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_NGO_MESSAGES : []
  )
  const [deliveryMessages, setDeliveryMessages] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_DELIVERY_MESSAGES : []
  )
  const [adminAnnouncements, setAdminAnnouncements] = useState(() =>
    IS_DEV_MOCK_MODE ? MOCK_ADMIN_ANNOUNCEMENTS : []
  )

  const imdPreviewBundle = IS_DEV_MOCK_MODE ? MOCK_IMD_PREVIEW_BUNDLE : null

  function appendAudit(actorName, actorRole, action, entity, details) {
    setAuditLogs((prev) => [
      {
        id: prev.length + 1,
        actor_name: actorName,
        actor_role: actorRole,
        action,
        entity,
        details,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ])
  }

  // Admin: Verify or Reject User/NGO/Coordinator/Volunteer Registration
  function decideUserVerification({ userId, verifiedById, verifierName, status, remarks, verificationType }) {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, account_status: status } : u))
    )
    setPartnerOrganizations((prev) =>
      prev.map((org) =>
        org.user_id === userId ? { ...org, verification_status: status } : org
      )
    )
    setVerificationRecords((prev) => [
      {
        id: prev.length + 1,
        user_id: userId,
        verified_by: verifiedById,
        verification_type: verificationType || 'ACCOUNT_VERIFICATION',
        status,
        remarks,
        verified_at: new Date().toISOString(),
      },
      ...prev,
    ])
    appendAudit(verifierName, 'ADMIN', `ACCOUNT_${status}`, `users#${userId}`, remarks)
  }

  function updateUserAccountStatus(userId, accountStatus, adminName) {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, account_status: accountStatus } : u))
    )
    appendAudit(adminName, 'ADMIN', 'UPDATED_ACCOUNT_STATUS', `users#${userId}`, `Status changed to ${accountStatus}`)
  }

  // Volunteer / Citizen / Coordinator: Submit Need Report + optional Evidence
  function submitNeedReport(payload, reporter) {
    const newId = needReports.length + 1
    const reportCode = generateReportCode(needReports.length)
    const created = {
      id: newId,
      report_code: reportCode,
      reporter_id: reporter.id,
      affected_area_id: Number(payload.affected_area_id),
      disaster_event_id: Number(payload.disaster_event_id),
      description: payload.description,
      estimated_families: Number(payload.estimated_families),
      address: payload.address,
      latitude: Number(payload.latitude),
      longitude: Number(payload.longitude),
      report_status: 'AWAITING_VERIFICATION',
      reported_at: new Date().toISOString(),
      requested_categories: payload.requested_categories || [],
      beneficiary_id: payload.beneficiary_id ? Number(payload.beneficiary_id) : null,
    }
    setNeedReports((prev) => [created, ...prev])

    if (payload.evidenceFileName) {
      setReportEvidence((prev) => [
        {
          id: prev.length + 1,
          report_id: newId,
          image_path: `/preview-evidence/${payload.evidenceFileName}`,
          sha256_hash: 'pending-backend-sha256-hash-computation',
          perceptual_hash: 'pending-backend-phash',
          capture_date: new Date().toISOString(),
          uploaded_at: new Date().toISOString(),
          gps_latitude: Number(payload.latitude),
          gps_longitude: Number(payload.longitude),
          verification_status: 'PENDING',
        },
        ...prev,
      ])
    }

    appendAudit(
      reporter.full_name,
      reporter.role,
      'SUBMITTED_NEED_REPORT',
      `need_reports#${newId} (${reportCode})`,
      `Reported ${created.estimated_families} affected families at ${created.address}`
    )
    setReportMessages((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        report_id: newId,
        report_code: reportCode,
        sender_id: reporter.id,
        sender_name: reporter.full_name,
        sender_role: reporter.role,
        message_type: 'SUBMISSION',
        message: `Submitted request for ${created.estimated_families} families at ${created.address}. ${created.description}`,
        created_at: new Date().toISOString(),
      },
    ])
    return created
  }

  // Coordinator: Ground-level verification, rejection, duplicate flag, or clarification request
  function submitReportVerification({ reportId, coordinator, decision, remarks }) {
    const nextReportStatus =
      decision === 'VERIFIED'
        ? 'VERIFIED'
        : decision === 'REJECTED'
          ? 'REJECTED'
          : decision === 'INFO_REQUESTED'
            ? 'INFO_REQUESTED'
            : 'FLAGGED_DUPLICATE'

    const target = needReports.find((r) => r.id === reportId)

    setNeedReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, report_status: nextReportStatus } : r))
    )
    if (decision !== 'INFO_REQUESTED') {
      setReportEvidence((prev) =>
        prev.map((ev) =>
          ev.report_id === reportId
            ? { ...ev, verification_status: decision === 'VERIFIED' ? 'VERIFIED' : 'FLAGGED' }
            : ev
        )
      )
    }
    setReportVerifications((prev) => [
      {
        id: prev.length + 1,
        report_id: reportId,
        coordinator_id: coordinator.id,
        decision,
        remarks,
        verified_at: new Date().toISOString(),
      },
      ...prev,
    ])
    setReportMessages((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        report_id: reportId,
        report_code: target?.report_code || `RL-${reportId}`,
        sender_id: coordinator.id,
        sender_name: coordinator.full_name,
        sender_role: coordinator.role,
        message_type:
          decision === 'INFO_REQUESTED' ? 'CLARIFICATION_REQUEST' : decision,
        message: remarks,
        created_at: new Date().toISOString(),
      },
    ])
    appendAudit(
      coordinator.full_name,
      coordinator.role,
      `REPORT_${decision}`,
      `need_reports#${reportId}`,
      remarks
    )
  }

  // Admin / Coordinator: Review Duplicate Match (report_matches)
  function reviewDuplicateMatch({ matchId, reviewer, reviewStatus, note }) {
    setReportMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? { ...m, review_status: reviewStatus, reviewed_by: reviewer.id, match_reason: note ? `${m.match_reason} | Review note: ${note}` : m.match_reason }
          : m
      )
    )
    const target = reportMatches.find((m) => m.id === matchId)
    if (target && reviewStatus === 'CONFIRMED_DUPLICATE') {
      setNeedReports((prev) =>
        prev.map((r) => (r.id === target.report_id ? { ...r, report_status: 'REJECTED' } : r))
      )
    }
    appendAudit(
      reviewer.full_name,
      reviewer.role,
      `DUPLICATE_${reviewStatus}`,
      `report_matches#${matchId}`,
      note || `Marked duplicate match as ${reviewStatus}`
    )
  }

  // Coordinator: Submit 6-factor Severity Assessment
  function submitSeverityAssessment(payload, coordinator) {
    const total =
      Number(payload.life_threat_score) +
      Number(payload.food_water_score) +
      Number(payload.families_score) +
      Number(payload.medical_shelter_score) +
      Number(payload.accessibility_score) +
      Number(payload.time_sensitivity_score)
    const level = payload.coordinator_override && payload.override_severity
      ? payload.override_severity
      : computeSeverityLevel(total)

    const record = {
      id: severityAssessments.length + 1,
      affected_area_id: Number(payload.affected_area_id),
      life_threat_score: Number(payload.life_threat_score),
      food_water_score: Number(payload.food_water_score),
      families_score: Number(payload.families_score),
      medical_shelter_score: Number(payload.medical_shelter_score),
      accessibility_score: Number(payload.accessibility_score),
      time_sensitivity_score: Number(payload.time_sensitivity_score),
      total_score: total,
      severity_level: level,
      coordinator_override: Boolean(payload.coordinator_override),
      override_reason: payload.override_reason || '',
      assessed_by: coordinator.id,
      assessed_at: new Date().toISOString(),
    }
    setSeverityAssessments((prev) => [record, ...prev])
    setAffectedAreas((prev) =>
      prev.map((a) =>
        a.id === Number(payload.affected_area_id) ? { ...a, severity_level: level } : a
      )
    )
    appendAudit(
      coordinator.full_name,
      coordinator.role,
      'SUBMITTED_SEVERITY_ASSESSMENT',
      `affected_areas#${payload.affected_area_id}`,
      `Total score ${total}/100 -> ${level}${record.coordinator_override ? ' (Coordinator Override)' : ''}`
    )
    return record
  }

  // Coordinator: Save IMD Weather Review Notes
  function updateWeatherReviewNote(obsId, reviewNotes, coordinator) {
    setWeatherObservations((prev) =>
      prev.map((o) =>
        o.id === obsId ? { ...o, review_notes: reviewNotes, reviewed_by: coordinator.id } : o
      )
    )
    appendAudit(
      coordinator.full_name,
      coordinator.role,
      'REVIEWED_IMD_WARNING',
      `weather_observations#${obsId}`,
      reviewNotes
    )
  }

  // Coordinator: Create Aid Need & send NGO Resource Request
  function createAidNeedAndNgoRequest({ affectedAreaId, resourceName, requiredQuantity, unit, priority, ngoId, resourceOfferId, coordinator }) {
    const newNeedId = aidNeeds.length + 1
    setAidNeeds((prev) => [
      {
        id: newNeedId,
        affected_area_id: Number(affectedAreaId),
        resource_name: resourceName,
        required_quantity: Number(requiredQuantity),
        fulfilled_quantity: 0,
        unit,
        priority,
        status: 'OPEN',
      },
      ...prev,
    ])
    if (ngoId) {
      const newReqId = ngoResourceRequests.length + 1
      setNgoResourceRequests((prev) => [
        {
          id: newReqId,
          aid_need_id: newNeedId,
          ngo_id: Number(ngoId),
          requested_by: coordinator.id,
          response_status: 'PENDING',
          coordinator_decision: 'AWAITING_REVIEW',
          requested_at: new Date().toISOString(),
          rejection_reason: '',
        },
        ...prev,
      ])
      if (resourceOfferId) {
        setNgoResourceRequestItems((prev) => [
          {
            id: prev.length + 1,
            request_id: newReqId,
            resource_offer_id: Number(resourceOfferId),
            requested_quantity: Number(requiredQuantity),
            offered_quantity: 0,
          },
          ...prev,
        ])
      }
    }
    appendAudit(
      coordinator.full_name,
      coordinator.role,
      'CREATED_AID_NEED',
      `aid_needs#${newNeedId}`,
      `Requested ${requiredQuantity} ${unit} of ${resourceName}`
    )
  }

  // NGO: Add Resource Offer (Inventory)
  function addResourceOffer(payload, ngoUser, ngoId) {
    const record = {
      id: resourceOffers.length + 1,
      ngo_id: ngoId,
      resource_name: payload.resource_name,
      total_quantity: Number(payload.total_quantity),
      reserved_quantity: 0,
      unit: payload.unit,
      expiry_date: payload.expiry_date || null,
      availability_status: payload.availability_status || 'AVAILABLE',
    }
    setResourceOffers((prev) => [record, ...prev])
    appendAudit(
      ngoUser.full_name,
      'NGO',
      'ADDED_RESOURCE_OFFER',
      `resource_offers#${record.id}`,
      `Added ${record.total_quantity} ${record.unit} of ${record.resource_name}`
    )
  }

  // NGO: Accept / Partially Accept / Reject incoming NGO Resource Request
  function respondToNgoResourceRequest({ requestId, responseStatus, offeredQuantity, rejectionReason, ngoUser }) {
    setNgoResourceRequests((prev) =>
      prev.map((req) =>
        req.id === requestId
          ? {
              ...req,
              response_status: responseStatus,
              rejection_reason: rejectionReason || '',
              coordinator_decision: responseStatus === 'REJECTED' ? 'REJECTED' : 'AWAITING_REVIEW',
            }
          : req
      )
    )
    if (offeredQuantity !== undefined && offeredQuantity !== null) {
      setNgoResourceRequestItems((prev) =>
        prev.map((item) =>
          item.request_id === requestId
            ? { ...item, offered_quantity: Number(offeredQuantity) }
            : item
        )
      )
    }
    appendAudit(
      ngoUser.full_name,
      'NGO',
      `NGO_REQUEST_${responseStatus}`,
      `ngo_resource_requests#${requestId}`,
      rejectionReason || `Offered quantity: ${offeredQuantity ?? 'Full'}`
    )
  }

  // Coordinator: Confirm NGO Allocation
  function confirmNgoAllocation({ requestId, coordinator }) {
    const req = ngoResourceRequests.find((r) => r.id === requestId)
    const item = ngoResourceRequestItems.find((i) => i.request_id === requestId)
    if (!req) return

    setNgoResourceRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, coordinator_decision: 'APPROVED' } : r))
    )
    const qty = item?.offered_quantity || item?.requested_quantity || 0
    if (item && qty > 0) {
      setAllocations((prev) => [
        {
          id: prev.length + 1,
          aid_need_id: req.aid_need_id,
          request_item_id: item.id,
          confirmed_quantity: qty,
          allocation_status: 'CONFIRMED',
        },
        ...prev,
      ])
      setAidNeeds((prev) =>
        prev.map((n) => {
          if (n.id !== req.aid_need_id) return n
          const nextFulfilled = Number(n.fulfilled_quantity) + Number(qty)
          return {
            ...n,
            fulfilled_quantity: nextFulfilled,
            status: nextFulfilled >= Number(n.required_quantity) ? 'FULFILLED' : 'PARTIALLY_FULFILLED',
          }
        })
      )
    }
    appendAudit(
      coordinator.full_name,
      coordinator.role,
      'CONFIRMED_ALLOCATION',
      `ngo_resource_requests#${requestId}`,
      `Confirmed allocation of ${qty} units`
    )
  }

  // Coordinator: Assign or Reassign Volunteer to Dispatch Task
  function assignVolunteerToTask({ taskId, volunteerProfileId, coordinator }) {
    setDispatchTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              volunteer_id: Number(volunteerProfileId),
              task_status: 'OFFERED',
              assigned_at: new Date().toISOString(),
            }
          : t
      )
    )
    setDispatchAssignments((prev) => [
      {
        id: prev.length + 1,
        dispatch_task_id: taskId,
        volunteer_id: Number(volunteerProfileId),
        assignment_status: 'OFFERED',
        decline_reason: null,
        assigned_at: new Date().toISOString(),
      },
      ...prev,
    ])
    appendAudit(
      coordinator.full_name,
      coordinator.role,
      'ASSIGNED_DISPATCH_TASK',
      `dispatch_tasks#${taskId}`,
      `Assigned/reassigned task #${taskId} to volunteer_profiles#${volunteerProfileId}`
    )
  }

  // Coordinator: Create new Dispatch Task
  function createDispatchTask({ deliveryPlanId, volunteerProfileId, pickupLocation, destination, cargoSummary, coordinator }) {
    const newId = dispatchTasks.length + 1
    setDispatchTasks((prev) => [
      {
        id: newId,
        delivery_plan_id: Number(deliveryPlanId),
        volunteer_id: volunteerProfileId ? Number(volunteerProfileId) : null,
        pickup_location: pickupLocation,
        destination,
        task_status: 'OFFERED',
        assigned_at: new Date().toISOString(),
        cargo_summary: cargoSummary,
      },
      ...prev,
    ])
    if (volunteerProfileId) {
      setDispatchAssignments((prev) => [
        {
          id: prev.length + 1,
          dispatch_task_id: newId,
          volunteer_id: Number(volunteerProfileId),
          assignment_status: 'OFFERED',
          decline_reason: null,
          assigned_at: new Date().toISOString(),
        },
        ...prev,
      ])
    }
    appendAudit(
      coordinator.full_name,
      coordinator.role,
      'CREATED_DISPATCH_TASK',
      `dispatch_tasks#${newId}`,
      `Dispatch from ${pickupLocation} to ${destination}`
    )
  }

  // Volunteer: Toggle availability
  function updateVolunteerAvailability(userId, availability, volunteerName) {
    setVolunteerProfiles((prev) =>
      prev.map((vp) => (vp.user_id === userId ? { ...vp, availability } : vp))
    )
    appendAudit(volunteerName, 'VOLUNTEER', 'UPDATED_AVAILABILITY', `volunteer_profiles`, `Availability set to ${availability}`)
  }

  // Volunteer: Accept or Decline Dispatch Task
  function respondToDispatchTask({ taskId, volunteerProfileId, volunteerName, accept, declineReason }) {
    setDispatchTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              task_status: accept ? 'IN_TRANSIT' : 'DECLINED',
              volunteer_id: accept ? volunteerProfileId : null,
            }
          : t
      )
    )
    setDispatchAssignments((prev) => [
      {
        id: prev.length + 1,
        dispatch_task_id: taskId,
        volunteer_id: volunteerProfileId,
        assignment_status: accept ? 'ACCEPTED' : 'DECLINED',
        decline_reason: accept ? null : declineReason || 'Unavailable at this time',
        assigned_at: new Date().toISOString(),
      },
      ...prev,
    ])
    appendAudit(
      volunteerName,
      'VOLUNTEER',
      accept ? 'ACCEPTED_DISPATCH' : 'DECLINED_DISPATCH',
      `dispatch_tasks#${taskId}`,
      accept ? 'Volunteer accepted task and is in transit.' : `Declined: ${declineReason}`
    )
  }

  // Volunteer: Submit Delivery Proof
  function submitDeliveryProof({ taskId, fileName, quantityDelivered, acknowledgementDetails, volunteerName }) {
    const newId = deliveryProofs.length + 1
    setDeliveryProofs((prev) => [
      {
        id: newId,
        dispatch_task_id: Number(taskId),
        image_path: `/preview-proofs/${fileName || 'handover_proof.jpg'}`,
        quantity_delivered: Number(quantityDelivered),
        acknowledgement_details: acknowledgementDetails,
        verification_status: 'PENDING',
        verified_by: null,
        delivered_at: new Date().toISOString(),
      },
      ...prev,
    ])
    setDispatchTasks((prev) =>
      prev.map((t) => (t.id === Number(taskId) ? { ...t, task_status: 'DELIVERED' } : t))
    )
    appendAudit(
      volunteerName,
      'VOLUNTEER',
      'UPLOADED_DELIVERY_PROOF',
      `delivery_proofs#${newId}`,
      `Uploaded proof for task #${taskId} (${quantityDelivered} delivered)`
    )
  }

  // Coordinator: Verify Delivery Proof
  function verifyDeliveryProof({ proofId, decision, coordinator }) {
    const proof = deliveryProofs.find((p) => p.id === proofId)
    setDeliveryProofs((prev) =>
      prev.map((p) =>
        p.id === proofId
          ? { ...p, verification_status: decision, verified_by: coordinator.id }
          : p
      )
    )
    if (proof && decision === 'VERIFIED') {
      setDispatchTasks((prev) =>
        prev.map((t) =>
          t.id === proof.dispatch_task_id ? { ...t, task_status: 'VERIFIED' } : t
        )
      )
    }
    appendAudit(
      coordinator.full_name,
      coordinator.role,
      `DELIVERY_PROOF_${decision}`,
      `delivery_proofs#${proofId}`,
      `Marked delivery proof #${proofId} as ${decision}`
    )
  }

  // Coordinator: Approve / Flag Beneficiary Distribution
  function updateDistributionStatus({ distributionId, status, coordinator }) {
    setBeneficiaryDistributions((prev) =>
      prev.map((d) =>
        d.id === distributionId
          ? {
              ...d,
              verification_status: status,
              approved_by: coordinator.id,
              delivered_at: status === 'DELIVERED' ? new Date().toISOString() : d.delivered_at,
            }
          : d
      )
    )
    appendAudit(
      coordinator.full_name,
      coordinator.role,
      `DISTRIBUTION_${status}`,
      `beneficiary_distributions#${distributionId}`,
      `Updated beneficiary distribution status to ${status}`
    )
  }

  // Any authorized stakeholder: Report a discrepancy
  function reportDiscrepancy({ reportCode, category, severity, description, reporter }) {
    const newId = discrepancies.length + 1
    setDiscrepancies((prev) => [
      {
        id: newId,
        report_code: reportCode,
        reported_by: `${reporter.full_name} (${reporter.role})`,
        category,
        severity,
        description,
        investigation_status: 'OPEN',
        created_at: new Date().toISOString(),
      },
      ...prev,
    ])
    appendAudit(
      reporter.full_name,
      reporter.role,
      'REPORTED_DISCREPANCY',
      `discrepancies#${newId}`,
      `${category} on ${reportCode}: ${description}`
    )
  }

  // Admin: Add Disaster Event
  function createDisasterEvent(payload, admin) {
    const newId = disasterEvents.length + 1
    setDisasterEvents((prev) => [
      {
        id: newId,
        disaster_name: payload.disaster_name,
        disaster_type: payload.disaster_type,
        start_date: payload.start_date,
        end_date: payload.end_date || null,
        status: payload.status || 'ACTIVE',
      },
      ...prev,
    ])
    appendAudit(admin.full_name, 'ADMIN', 'CREATED_DISASTER_EVENT', `disaster_events#${newId}`, payload.disaster_name)
  }

  // Profile updates
  function updateNgoOrganization(ngoId, patch, user) {
    setPartnerOrganizations((prev) =>
      prev.map((o) => (o.id === ngoId ? { ...o, ...patch } : o))
    )
    appendAudit(user.full_name, 'NGO', 'UPDATED_ORG_PROFILE', `partner_organizations#${ngoId}`, 'Updated NGO profile details')
  }

  function updateVolunteerProfileData(userId, patch, user) {
    setVolunteerProfiles((prev) =>
      prev.map((vp) => (vp.user_id === userId ? { ...vp, ...patch } : vp))
    )
    appendAudit(user.full_name, 'VOLUNTEER', 'UPDATED_VOLUNTEER_PROFILE', `volunteer_profiles`, 'Updated skills/vehicle/capacity')
  }

  // === TWO-WAY COMMUNICATION & RESPONSE ACTIONS (SECTION 12) ===

  // A & B: General User / Volunteer <-> Field Controller report thread message
  function addReportMessage({ reportId, sender, message, messageType = 'MESSAGE' }) {
    const rep = needReports.find((r) => r.id === Number(reportId))
    const entry = {
      id: reportMessages.length + 1,
      report_id: Number(reportId),
      report_code: rep?.report_code || `RL-${reportId}`,
      sender_id: sender.id,
      sender_name: sender.full_name,
      sender_role: sender.role,
      message_type: messageType,
      message,
      created_at: new Date().toISOString(),
    }
    setReportMessages((prev) => [...prev, entry])
    appendAudit(sender.full_name, sender.role, `REPORT_${messageType}`, `need_reports#${reportId}`, message)
    return entry
  }

  // A & B: User / Volunteer replies to Field Controller clarification & updates request fields
  function replyAndUpdateReport({ reportId, sender, replyMessage, updatedDescription, updatedFamilies, updatedAddress }) {
    const rep = needReports.find((r) => r.id === Number(reportId))
    setNeedReports((prev) =>
      prev.map((r) => {
        if (r.id !== Number(reportId)) return r
        return {
          ...r,
          description: updatedDescription?.trim() ? updatedDescription.trim() : r.description,
          estimated_families:
            updatedFamilies && Number(updatedFamilies) > 0
              ? Number(updatedFamilies)
              : r.estimated_families,
          address: updatedAddress?.trim() ? updatedAddress.trim() : r.address,
          report_status:
            r.report_status === 'INFO_REQUESTED' ? 'AWAITING_VERIFICATION' : r.report_status,
        }
      })
    )
    const entry = {
      id: reportMessages.length + 1,
      report_id: Number(reportId),
      report_code: rep?.report_code || `RL-${reportId}`,
      sender_id: sender.id,
      sender_name: sender.full_name,
      sender_role: sender.role,
      message_type: 'CLARIFICATION_REPLY',
      message: replyMessage,
      created_at: new Date().toISOString(),
    }
    setReportMessages((prev) => [...prev, entry])
    appendAudit(
      sender.full_name,
      sender.role,
      'REPLIED_AND_UPDATED_REPORT',
      `need_reports#${reportId}`,
      replyMessage
    )
    return entry
  }

  // A & G: Mark Need Report as COMPLETED after verified delivery
  function completeNeedReport({ reportId, actor, remarks }) {
    const rep = needReports.find((r) => r.id === Number(reportId))
    setNeedReports((prev) =>
      prev.map((r) => (r.id === Number(reportId) ? { ...r, report_status: 'COMPLETED' } : r))
    )
    setReportMessages((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        report_id: Number(reportId),
        report_code: rep?.report_code || `RL-${reportId}`,
        sender_id: actor.id,
        sender_name: actor.full_name,
        sender_role: actor.role,
        message_type: 'COMPLETED',
        message: remarks || 'Assistance delivery verified and request marked successfully completed.',
        created_at: new Date().toISOString(),
      },
    ])
    appendAudit(actor.full_name, actor.role, 'COMPLETED_REQUEST', `need_reports#${reportId}`, remarks || 'Request completed')
  }

  // C: Field Controller <-> Partner NGO conversation message
  function addNgoMessage({ ngoRequestId, sender, message, messageType = 'MESSAGE' }) {
    const entry = {
      id: ngoMessages.length + 1,
      ngo_request_id: Number(ngoRequestId),
      sender_id: sender.id,
      sender_name: sender.full_name,
      sender_role: sender.role,
      message_type: messageType,
      message,
      created_at: new Date().toISOString(),
    }
    setNgoMessages((prev) => [...prev, entry])
    appendAudit(sender.full_name, sender.role, `NGO_MSG_${messageType}`, `ngo_resource_requests#${ngoRequestId}`, message)
    return entry
  }

  // C: Field Controller sends a revised resource request quantity & message to NGO
  function reviseNgoResourceRequest({ ngoRequestId, revisedQuantity, note, coordinator }) {
    setNgoResourceRequests((prev) =>
      prev.map((r) =>
        r.id === Number(ngoRequestId)
          ? {
              ...r,
              response_status: 'PENDING',
              coordinator_decision: 'AWAITING_REVIEW',
              rejection_reason: '',
            }
          : r
      )
    )
    setNgoResourceRequestItems((prev) =>
      prev.map((i) =>
        i.request_id === Number(ngoRequestId)
          ? { ...i, requested_quantity: Number(revisedQuantity), offered_quantity: 0 }
          : i
      )
    )
    setNgoMessages((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        ngo_request_id: Number(ngoRequestId),
        sender_id: coordinator.id,
        sender_name: coordinator.full_name,
        sender_role: coordinator.role,
        message_type: 'REVISED_REQUEST',
        message: `Revised requested quantity to ${revisedQuantity}. ${note}`,
        created_at: new Date().toISOString(),
      },
    ])
    appendAudit(
      coordinator.full_name,
      coordinator.role,
      'REVISED_NGO_REQUEST',
      `ngo_resource_requests#${ngoRequestId}`,
      `Revised quantity to ${revisedQuantity}: ${note}`
    )
  }

  // C: Field Controller approaches another certified NGO for remaining/unfulfilled aid need
  function approachAnotherNgo({ aidNeedId, ngoId, requestedQuantity, note, coordinator }) {
    const newReqId = ngoResourceRequests.length + 1
    setNgoResourceRequests((prev) => [
      {
        id: newReqId,
        aid_need_id: Number(aidNeedId),
        ngo_id: Number(ngoId),
        requested_by: coordinator.id,
        response_status: 'PENDING',
        coordinator_decision: 'AWAITING_REVIEW',
        requested_at: new Date().toISOString(),
        rejection_reason: '',
      },
      ...prev,
    ])
    const fallbackOffer = resourceOffers.find((o) => o.ngo_id === Number(ngoId))
    setNgoResourceRequestItems((prev) => [
      {
        id: prev.length + 1,
        request_id: newReqId,
        resource_offer_id: fallbackOffer?.id || 1,
        requested_quantity: Number(requestedQuantity),
        offered_quantity: 0,
      },
      ...prev,
    ])
    setNgoMessages((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        ngo_request_id: newReqId,
        sender_id: coordinator.id,
        sender_name: coordinator.full_name,
        sender_role: coordinator.role,
        message_type: 'RESOURCE_REQUEST',
        message: `Fallback request for ${requestedQuantity} units sent to certified NGO. ${note || ''}`,
        created_at: new Date().toISOString(),
      },
    ])
    appendAudit(
      coordinator.full_name,
      coordinator.role,
      'APPROACHED_ALTERNATE_NGO',
      `ngo_resource_requests#${newReqId}`,
      `Approached NGO #${ngoId} for ${requestedQuantity} units`
    )
    return newReqId
  }

  // D: Field Controller <-> Volunteer delivery instruction or field update
  function addDeliveryMessage({ dispatchTaskId, sender, messageType, message, attachment = null }) {
    const entry = {
      id: deliveryMessages.length + 1,
      dispatch_task_id: Number(dispatchTaskId),
      sender_id: sender.id,
      sender_name: sender.full_name,
      sender_role: sender.role,
      message_type: messageType,
      message,
      attachment,
      created_at: new Date().toISOString(),
    }
    setDeliveryMessages((prev) => [...prev, entry])
    if (messageType === 'CONFIRM_DELIVERY') {
      setDispatchTasks((prev) =>
        prev.map((t) =>
          t.id === Number(dispatchTaskId) ? { ...t, task_status: 'DELIVERED' } : t
        )
      )
    }
    appendAudit(
      sender.full_name,
      sender.role,
      `DELIVERY_${messageType}`,
      `dispatch_tasks#${dispatchTaskId}`,
      message
    )
    return entry
  }

  // B & D: Field Controller requests correction on a submitted delivery proof
  function requestDeliveryProofCorrection({ proofId, coordinator, correctionNotes }) {
    const proof = deliveryProofs.find((p) => p.id === proofId)
    setDeliveryProofs((prev) =>
      prev.map((p) =>
        p.id === proofId
          ? { ...p, verification_status: 'CORRECTION_REQUESTED', verified_by: coordinator.id }
          : p
      )
    )
    if (proof) {
      setDispatchTasks((prev) =>
        prev.map((t) =>
          t.id === proof.dispatch_task_id ? { ...t, task_status: 'IN_TRANSIT' } : t
        )
      )
      setDeliveryMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          dispatch_task_id: proof.dispatch_task_id,
          sender_id: coordinator.id,
          sender_name: coordinator.full_name,
          sender_role: coordinator.role,
          message_type: 'CORRECTION_REQUESTED',
          message: `Delivery Proof #${proofId} requires correction: ${correctionNotes}`,
          attachment: null,
          created_at: new Date().toISOString(),
        },
      ])
    }
    appendAudit(
      coordinator.full_name,
      coordinator.role,
      'DELIVERY_PROOF_CORRECTION_REQUESTED',
      `delivery_proofs#${proofId}`,
      correctionNotes
    )
  }

  // E: Admin broadcasts platform-wide or role-targeted announcement
  function publishAdminAnnouncement({ title, message, targetRoles, priority = 'INFO', admin }) {
    const entry = {
      id: adminAnnouncements.length + 1,
      title,
      message,
      target_roles: targetRoles && targetRoles.length > 0 ? targetRoles : ['ALL'],
      priority,
      sender_name: admin.full_name,
      sender_role: 'ADMIN',
      created_at: new Date().toISOString(),
    }
    setAdminAnnouncements((prev) => [entry, ...prev])
    appendAudit(
      admin.full_name,
      'ADMIN',
      'BROADCAST_ANNOUNCEMENT',
      `announcements#${entry.id}`,
      `[${priority}] To ${entry.target_roles.join(', ')}: ${title}`
    )
    return entry
  }

  return (
    <PreviewDataContext.Provider
      value={{
        dataSource: IS_DEV_MOCK_MODE ? 'DEV_PREVIEW_MOCK' : 'LIVE_API_PENDING',
        isMockMode: IS_DEV_MOCK_MODE,
        users,
        volunteerProfiles,
        coordinatorProfiles,
        partnerOrganizations,
        verificationRecords,
        disasterEvents,
        affectedAreas,
        weatherObservations,
        severityAssessments,
        imdPreviewBundle,
        needReports,
        reportEvidence,
        reportMatches,
        reportVerifications,
        aidNeeds,
        resourceOffers,
        ngoResourceRequests,
        ngoResourceRequestItems,
        allocations,
        deliveryPlans,
        dispatchTasks,
        dispatchAssignments,
        deliveryProofs,
        beneficiaries,
        beneficiaryDistributions,
        auditLogs,
        discrepancies,
        reportMessages,
        ngoMessages,
        deliveryMessages,
        adminAnnouncements,
        // Actions
        decideUserVerification,
        updateUserAccountStatus,
        submitNeedReport,
        submitReportVerification,
        reviewDuplicateMatch,
        submitSeverityAssessment,
        updateWeatherReviewNote,
        createAidNeedAndNgoRequest,
        addResourceOffer,
        respondToNgoResourceRequest,
        confirmNgoAllocation,
        assignVolunteerToTask,
        createDispatchTask,
        updateVolunteerAvailability,
        respondToDispatchTask,
        submitDeliveryProof,
        verifyDeliveryProof,
        updateDistributionStatus,
        reportDiscrepancy,
        createDisasterEvent,
        updateNgoOrganization,
        updateVolunteerProfileData,
        // Two-way Communication Actions
        addReportMessage,
        replyAndUpdateReport,
        completeNeedReport,
        addNgoMessage,
        reviseNgoResourceRequest,
        approachAnotherNgo,
        addDeliveryMessage,
        requestDeliveryProofCorrection,
        publishAdminAnnouncement,
      }}
    >
      {children}
    </PreviewDataContext.Provider>
  )
}

export function usePreviewData() {
  const ctx = useContext(PreviewDataContext)
  if (!ctx) throw new Error('usePreviewData must be used inside PreviewDataProvider')
  return ctx
}
