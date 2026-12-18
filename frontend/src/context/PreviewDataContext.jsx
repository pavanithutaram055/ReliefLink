import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { IS_DEV_MOCK_MODE, ROLES } from '../utils/constants'
import { useAuth } from './AuthContext'
import { useNotifications } from './NotificationContext'
import { userService } from '../services/users/userService'
import { organizationService } from '../services/organizations/organizationService'
import { mapService } from '../services/maps/mapService'
import { needReportService } from '../services/requests/needReportService'
import { resourceService } from '../services/requests/resourceService'
import { deliveryService } from '../services/requests/deliveryService'
import { beneficiaryService } from '../services/requests/beneficiaryService'
import { notificationService } from '../services/notifications/notificationService'
import { communicationService } from '../services/communications/communicationService'
import { reportService } from '../services/reports/reportService'

const PreviewDataContext = createContext(null)

/**
 * Operational Data Provider — connects all 42 ReliefLink UI screens to live Spring Boot REST APIs.
 * Never falls back to mock data when VITE_USE_MOCK_DATA=false.
 */
export function PreviewDataProvider({ children }) {
  const { user, isAuthenticated } = useAuth()
  const { pushToast, refreshNotifications } = useNotifications()

  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const [fulfilmentReport, setFulfilmentReport] = useState(null)

  const [users, setUsers] = useState([])
  const [volunteerProfiles, setVolunteerProfiles] = useState([])
  const [coordinatorProfiles, setCoordinatorProfiles] = useState([])
  const [partnerOrganizations, setPartnerOrganizations] = useState([])
  const [verificationRecords, setVerificationRecords] = useState([])
  const [disasterEvents, setDisasterEvents] = useState([])
  const [affectedAreas, setAffectedAreas] = useState([])
  const [weatherObservations, setWeatherObservations] = useState([])
  const [severityAssessments, setSeverityAssessments] = useState([])
  const [needReports, setNeedReports] = useState([])
  const [reportEvidence, setReportEvidence] = useState([])
  const [reportMatches, setReportMatches] = useState([])
  const [reportVerifications, setReportVerifications] = useState([])
  const [aidNeeds, setAidNeeds] = useState([])
  const [resourceOffers, setResourceOffers] = useState([])
  const [ngoResourceRequests, setNgoResourceRequests] = useState([])
  const [ngoResourceRequestItems, setNgoResourceRequestItems] = useState([])
  const [allocations, setAllocations] = useState([])
  const [deliveryPlans, setDeliveryPlans] = useState([])
  const [dispatchTasks, setDispatchTasks] = useState([])
  const [dispatchAssignments, setDispatchAssignments] = useState([])
  const [deliveryProofs, setDeliveryProofs] = useState([])
  const [beneficiaries, setBeneficiaries] = useState([])
  const [beneficiaryDistributions, setBeneficiaryDistributions] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [discrepancies, setDiscrepancies] = useState([])
  const [reportMessages, setReportMessages] = useState([])
  const [ngoMessages, setNgoMessages] = useState([])
  const [deliveryMessages, setDeliveryMessages] = useState([])
  const [adminAnnouncements, setAdminAnnouncements] = useState([])
  const [publicOverview, setPublicOverview] = useState(null)

  const imdPreviewBundle = null

  const safeData = (settled) =>
    settled.status === 'fulfilled' && Array.isArray(settled.value?.data)
      ? settled.value.data
      : []

  const loadPublicOverview = useCallback(async () => {
    try {
      const { data } = await reportService.getPublicOverview()
      setPublicOverview(data)
      if (!isAuthenticated) {
        setAffectedAreas(Array.isArray(data?.affected_areas) ? data.affected_areas : [])
        setPartnerOrganizations(Array.isArray(data?.verified_partners) ? data.verified_partners : [])
      }
    } catch {
      // Landing page degrades gracefully without mock data
    }
  }, [isAuthenticated])

  const refreshData = useCallback(async () => {
    if (!isAuthenticated || !user) {
      await loadPublicOverview()
      return
    }

    setLoading(true)
    setApiError('')
    try {
      const role = user.role
      const isAdmin = role === ROLES.ADMIN
      const isCoord = role === ROLES.COORDINATOR
      const isVol = role === ROLES.VOLUNTEER
      const isNgo = role === ROLES.NGO

      const [
        disastersRes,
        areasRes,
        weatherRes,
        severityRes,
        reportsRes,
        evidenceRes,
        reportVerifRes,
        aidNeedsRes,
        offersRes,
        ngoReqsRes,
        ngoReqItemsRes,
        allocsRes,
        plansRes,
        tasksRes,
        assignsRes,
        proofsRes,
        beneficiariesRes,
        distsRes,
        orgsRes,
        announcementsRes,
        reportMsgsRes,
        ngoMsgsRes,
        deliveryMsgsRes,
        usersRes,
        verifsRes,
        coordsRes,
        volsRes,
        matchesRes,
        discrepanciesRes,
        auditsRes,
        fulfilmentRes,
      ] = await Promise.allSettled([
        mapService.getDisasters(),
        mapService.getAffectedAreas(),
        mapService.getWeatherObservations(),
        mapService.getSeverityAssessments(),
        needReportService.getReports(),
        needReportService.getAllEvidence(),
        needReportService.getAllVerifications(),
        resourceService.getAidNeeds(),
        resourceService.getResourceOffers(),
        resourceService.getNgoRequests(),
        resourceService.getNgoRequestItems(),
        resourceService.getAllocations(),
        deliveryService.getDeliveryPlans(),
        deliveryService.getDispatchTasks(),
        deliveryService.getAssignments(),
        deliveryService.getDeliveryProofs(),
        beneficiaryService.getBeneficiaries(),
        beneficiaryService.getDistributions(),
        organizationService.getOrganizations(),
        communicationService.getAnnouncements(),
        communicationService.getAllReportMessages(),
        communicationService.getAllNgoMessages(),
        communicationService.getAllDeliveryMessages(),
        isAdmin || isCoord ? userService.getAllUsers() : Promise.resolve({ data: [user] }),
        isAdmin || isCoord
          ? userService.getVerificationRecords()
          : userService.getVerificationRecords(user.id),
        isAdmin || isCoord ? userService.getCoordinators() : Promise.resolve({ data: [] }),
        isAdmin || isCoord || isVol ? userService.getVolunteers() : Promise.resolve({ data: [] }),
        isAdmin || isCoord ? needReportService.getDuplicateMatches() : Promise.resolve({ data: [] }),
        isAdmin || isCoord || isVol ? needReportService.getDiscrepancies() : Promise.resolve({ data: [] }),
        isAdmin ? notificationService.getAuditLogs() : Promise.resolve({ data: [] }),
        isAdmin || isCoord || isNgo ? reportService.getFulfilmentReport() : Promise.resolve({ data: null }),
      ])

      setDisasterEvents(safeData(disastersRes))
      setAffectedAreas(safeData(areasRes))
      setWeatherObservations(safeData(weatherRes))
      setSeverityAssessments(safeData(severityRes))
      setNeedReports(safeData(reportsRes))
      setReportEvidence(safeData(evidenceRes))
      setReportVerifications(safeData(reportVerifRes))
      setAidNeeds(safeData(aidNeedsRes))
      setResourceOffers(safeData(offersRes))
      setNgoResourceRequests(safeData(ngoReqsRes))
      setNgoResourceRequestItems(safeData(ngoReqItemsRes))
      setAllocations(safeData(allocsRes))
      setDeliveryPlans(safeData(plansRes))
      setDispatchTasks(safeData(tasksRes))
      setDispatchAssignments(safeData(assignsRes))
      setDeliveryProofs(safeData(proofsRes))
      setBeneficiaries(safeData(beneficiariesRes))
      setBeneficiaryDistributions(safeData(distsRes))
      setPartnerOrganizations(safeData(orgsRes))
      setAdminAnnouncements(safeData(announcementsRes))
      setReportMessages(safeData(reportMsgsRes))
      setNgoMessages(safeData(ngoMsgsRes))
      setDeliveryMessages(safeData(deliveryMsgsRes))
      setUsers(safeData(usersRes))
      setVerificationRecords(safeData(verifsRes))
      setCoordinatorProfiles(safeData(coordsRes))
      setVolunteerProfiles(safeData(volsRes))
      setReportMatches(safeData(matchesRes))
      setDiscrepancies(safeData(discrepanciesRes))
      setAuditLogs(safeData(auditsRes))
      if (fulfilmentRes.status === 'fulfilled' && fulfilmentRes.value?.data) {
        setFulfilmentReport(fulfilmentRes.value.data)
      }

      await refreshNotifications()
    } catch (err) {
      setApiError(err?.friendlyMessage || 'Failed to load live data from ReliefLink backend.')
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated, user, loadPublicOverview, refreshNotifications])

  useEffect(() => {
    refreshData()
  }, [refreshData])

  const handleApiError = (err, fallback) => {
    pushToast({
      title: 'Action Failed',
      message: err?.friendlyMessage || fallback,
      variant: 'error',
    })
  }

  // --- LIVE MUTATION ACTIONS (Backed exclusively by Spring Boot REST APIs) ---

  async function decideUserVerification({ userId, status, remarks, verificationType }) {
    try {
      await userService.updateAccountStatus(userId, {
        account_status: status,
        verification_type: verificationType || 'ACCOUNT_VERIFICATION',
        remarks,
      })
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to update verification status.')
      throw err
    }
  }

  async function updateUserAccountStatus(userId, accountStatus) {
    try {
      await userService.updateAccountStatus(userId, { account_status: accountStatus })
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to update account status.')
      throw err
    }
  }

  async function submitNeedReport(payload) {
    try {
      const { data } = await needReportService.createReport(payload)
      await refreshData()
      return data
    } catch (err) {
      handleApiError(err, 'Failed to submit need report.')
      throw err
    }
  }

  async function submitReportVerification({ reportId, decision, remarks }) {
    try {
      await needReportService.submitVerification(reportId, { decision, remarks })
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to submit report verification.')
      throw err
    }
  }

  async function reviewDuplicateMatch({ matchId, reviewStatus, note }) {
    try {
      await needReportService.reviewDuplicateMatch(matchId, {
        review_status: reviewStatus,
        remarks: note,
      })
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to review duplicate match.')
      throw err
    }
  }

  async function submitSeverityAssessment(payload) {
    try {
      const { data } = await mapService.submitSeverityAssessment(payload)
      await refreshData()
      return data
    } catch (err) {
      handleApiError(err, 'Failed to submit severity assessment.')
      throw err
    }
  }

  async function updateWeatherReviewNote(obsId, reviewNotes) {
    try {
      await mapService.saveWeatherObservationNote(obsId, { review_notes: reviewNotes })
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to save weather observation notes.')
      throw err
    }
  }

  async function createAidNeedAndNgoRequest({
    affectedAreaId,
    resourceName,
    requiredQuantity,
    unit,
    priority,
    ngoId,
    resourceOfferId,
  }) {
    try {
      const { data: createdNeed } = await resourceService.createAidNeed({
        affected_area_id: Number(affectedAreaId),
        resource_name: resourceName,
        required_quantity: Number(requiredQuantity),
        unit,
        priority,
      })
      if (ngoId) {
        await resourceService.createNgoRequest({
          aid_need_id: createdNeed.id,
          ngo_id: Number(ngoId),
          resource_offer_id: resourceOfferId ? Number(resourceOfferId) : null,
          requested_quantity: Number(requiredQuantity),
        })
      }
      await refreshData()
      return createdNeed
    } catch (err) {
      handleApiError(err, 'Failed to create aid need and NGO request.')
      throw err
    }
  }

  async function addResourceOffer(payload) {
    try {
      const { data } = await resourceService.createResourceOffer({
        resource_name: payload.resource_name,
        total_quantity: Number(payload.total_quantity),
        unit: payload.unit,
        expiry_date: payload.expiry_date || null,
      })
      await refreshData()
      return data
    } catch (err) {
      handleApiError(err, 'Failed to publish resource offer.')
      throw err
    }
  }

  async function respondToNgoResourceRequest({
    requestId,
    responseStatus,
    offeredQuantity,
    rejectionReason,
  }) {
    try {
      await resourceService.respondToNgoRequest(requestId, {
        response_status: responseStatus,
        offered_quantity: offeredQuantity !== undefined && offeredQuantity !== null ? Number(offeredQuantity) : null,
        rejection_reason: rejectionReason || '',
      })
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to submit NGO response.')
      throw err
    }
  }

  async function confirmNgoAllocation({ requestId }) {
    try {
      const req = ngoResourceRequests.find((r) => r.id === requestId)
      const item = ngoResourceRequestItems.find((i) => i.request_id === requestId)
      if (!req) return
      const qty = item?.offered_quantity || item?.requested_quantity
      await resourceService.allocateForNeed(req.aid_need_id, {
        request_item_id: item?.id,
        ngo_request_id: requestId,
        confirmed_quantity: qty,
      })
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to confirm resource allocation.')
      throw err
    }
  }

  async function assignVolunteerToTask({ taskId, volunteerProfileId }) {
    try {
      await deliveryService.assignVolunteer(taskId, Number(volunteerProfileId))
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to assign volunteer.')
      throw err
    }
  }

  async function createDispatchTask({
    deliveryPlanId,
    volunteerProfileId,
    pickupLocation,
    destination,
  }) {
    try {
      await deliveryService.createDispatchTask({
        delivery_plan_id: deliveryPlanId ? Number(deliveryPlanId) : null,
        volunteer_id: volunteerProfileId ? Number(volunteerProfileId) : null,
        pickup_location: pickupLocation,
        destination,
      })
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to create dispatch task.')
      throw err
    }
  }

  async function updateVolunteerAvailability(userId, availability) {
    try {
      const profile = volunteerProfiles.find((vp) => vp.user_id === userId)
      if (!profile) return
      await userService.updateVolunteerAvailability(profile.id, availability)
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to update volunteer availability.')
      throw err
    }
  }

  async function respondToDispatchTask({ taskId, accept, declineReason }) {
    try {
      await deliveryService.updateDispatchStatus(taskId, {
        status: accept ? 'ACCEPTED' : 'DECLINED',
        decline_reason: accept ? null : declineReason || 'Unavailable',
      })
      if (accept) {
        await deliveryService.updateDispatchStatus(taskId, { status: 'IN_TRANSIT' })
      }
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to update dispatch task status.')
      throw err
    }
  }

  async function submitDeliveryProof({
    taskId,
    file,
    fileName,
    quantityDelivered,
    acknowledgementDetails,
  }) {
    try {
      if (file instanceof File) {
        const fd = new FormData()
        fd.append('image', file)
        fd.append('quantity_delivered', String(quantityDelivered))
        fd.append('acknowledgement_details', acknowledgementDetails)
        await deliveryService.uploadDeliveryProof(taskId, fd)
      } else {
        await deliveryService.confirmDelivery(taskId, {
          quantity_delivered: Number(quantityDelivered),
          acknowledgement_details: acknowledgementDetails,
          image_path: fileName ? `/uploads/delivery-proofs/${fileName}` : null,
        })
      }
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to confirm delivery proof.')
      throw err
    }
  }

  async function verifyDeliveryProof({ proofId, decision }) {
    try {
      await deliveryService.verifyDeliveryProof(proofId, { verification_status: decision })
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to verify delivery proof.')
      throw err
    }
  }

  async function updateDistributionStatus({ distributionId, status }) {
    try {
      await beneficiaryService.approveDistribution(distributionId, { verification_status: status })
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to update distribution status.')
      throw err
    }
  }

  async function reportDiscrepancy({ reportCode, category, severity, description }) {
    try {
      await needReportService.reportDiscrepancy({
        report_code: reportCode,
        category,
        severity,
        description,
      })
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to submit discrepancy report.')
      throw err
    }
  }

  async function createDisasterEvent(payload) {
    try {
      await mapService.createDisaster(payload)
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to create disaster event.')
      throw err
    }
  }

  async function updateNgoOrganization(ngoId, patch) {
    try {
      await organizationService.updateOrganizationProfile(ngoId, patch)
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to update organization profile.')
      throw err
    }
  }

  async function updateVolunteerProfileData(userId, patch) {
    try {
      const profile = volunteerProfiles.find((vp) => vp.user_id === userId)
      if (!profile) return
      await userService.updateVolunteerProfile(profile.id, patch)
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to update volunteer profile.')
      throw err
    }
  }

  async function addReportMessage({ reportId, message, messageType = 'MESSAGE' }) {
    try {
      const { data } = await communicationService.postReportMessage(reportId, {
        message_type: messageType,
        message,
      })
      await refreshData()
      return data
    } catch (err) {
      handleApiError(err, 'Failed to send report message.')
      throw err
    }
  }

  async function replyAndUpdateReport({
    reportId,
    replyMessage,
    updatedDescription,
    updatedFamilies,
    updatedAddress,
  }) {
    try {
      await communicationService.updateNeedReportOnClarification(reportId, {
        replyMessage,
        updatedDescription,
        updatedFamilies,
        updatedAddress,
      })
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to submit clarification update.')
      throw err
    }
  }

  async function completeNeedReport({ reportId, remarks }) {
    try {
      await needReportService.updateReportStatus(reportId, { report_status: 'COMPLETED' })
      if (remarks) {
        await communicationService.postReportMessage(reportId, {
          message_type: 'COMPLETED',
          message: remarks,
        })
      }
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to mark need report completed.')
      throw err
    }
  }

  async function addNgoMessage({ ngoRequestId, message, messageType = 'MESSAGE' }) {
    try {
      const { data } = await communicationService.postNgoRequestMessage(ngoRequestId, {
        message_type: messageType,
        message,
      })
      await refreshData()
      return data
    } catch (err) {
      handleApiError(err, 'Failed to send NGO message.')
      throw err
    }
  }

  async function reviseNgoResourceRequest({ ngoRequestId, revisedQuantity, note }) {
    try {
      await communicationService.reviseNgoResourceRequest(ngoRequestId, {
        revised_quantity: Number(revisedQuantity),
        note,
      })
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to revise NGO resource request.')
      throw err
    }
  }

  async function approachAnotherNgo({ aidNeedId, ngoId, requestedQuantity, note }) {
    try {
      const { data } = await resourceService.createNgoRequest({
        aid_need_id: Number(aidNeedId),
        ngo_id: Number(ngoId),
        requested_quantity: Number(requestedQuantity),
      })
      if (note && data?.id) {
        await communicationService.postNgoRequestMessage(data.id, {
          message_type: 'RESOURCE_REQUEST',
          message: note,
        })
      }
      await refreshData()
      return data?.id
    } catch (err) {
      handleApiError(err, 'Failed to send fallback NGO request.')
      throw err
    }
  }

  async function addDeliveryMessage({ dispatchTaskId, messageType, message, attachment = null }) {
    try {
      const { data } = await communicationService.postDeliveryMessage(dispatchTaskId, {
        message_type: messageType,
        message,
        attachment,
      })
      await refreshData()
      return data
    } catch (err) {
      handleApiError(err, 'Failed to send delivery update.')
      throw err
    }
  }

  async function requestDeliveryProofCorrection({ proofId, correctionNotes }) {
    try {
      const proof = deliveryProofs.find((p) => p.id === proofId)
      await deliveryService.verifyDeliveryProof(proofId, {
        verification_status: 'CORRECTION_REQUESTED',
      })
      if (proof && correctionNotes) {
        await communicationService.postDeliveryMessage(proof.dispatch_task_id, {
          message_type: 'CORRECTION_REQUESTED',
          message: `Delivery Proof #${proofId} requires correction: ${correctionNotes}`,
        })
      }
      await refreshData()
    } catch (err) {
      handleApiError(err, 'Failed to request delivery proof correction.')
      throw err
    }
  }

  async function publishAdminAnnouncement({ title, message, targetRoles, priority = 'INFO' }) {
    try {
      const { data } = await communicationService.broadcastAnnouncement({
        title,
        message,
        target_roles: targetRoles && targetRoles.length > 0 ? targetRoles : ['ALL'],
        priority,
      })
      await refreshData()
      return data
    } catch (err) {
      handleApiError(err, 'Failed to broadcast announcement.')
      throw err
    }
  }

  return (
    <PreviewDataContext.Provider
      value={{
        dataSource: 'LIVE_API',
        isMockMode: IS_DEV_MOCK_MODE,
        loading,
        apiError,
        refreshData,
        fulfilmentReport,
        publicOverview,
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
