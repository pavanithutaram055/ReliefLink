import httpClient from '../api/httpClient'
import { WS_BASE_URL } from '../../utils/constants'

/**
 * Two-Way Communication & Broadcast API Service
 * Prepared for future Spring Boot REST + WebSocket/STOMP integration without altering
 * existing MySQL schema.sql tables (thread messages can persist via MongoDB or a future table).
 * Status: AWAITING BACKEND IMPLEMENTATION
 */
export const communicationService = {
  // General User / Volunteer <-> Field Controller on need_reports
  getReportMessages: (reportId) => httpClient.get(`/need-reports/${reportId}/messages`),
  postReportMessage: (reportId, payload) =>
    httpClient.post(`/need-reports/${reportId}/messages`, payload),
  updateNeedReportOnClarification: (reportId, payload) =>
    httpClient.patch(`/need-reports/${reportId}/clarify`, payload),

  // Field Controller <-> Partner NGO on ngo_resource_requests
  getNgoRequestMessages: (ngoRequestId) =>
    httpClient.get(`/resources/ngo-requests/${ngoRequestId}/messages`),
  postNgoRequestMessage: (ngoRequestId, payload) =>
    httpClient.post(`/resources/ngo-requests/${ngoRequestId}/messages`, payload),
  reviseNgoResourceRequest: (ngoRequestId, payload) =>
    httpClient.patch(`/resources/ngo-requests/${ngoRequestId}/revise`, payload),

  // Field Controller <-> Volunteer during delivery on dispatch_tasks
  getDeliveryMessages: (dispatchTaskId) =>
    httpClient.get(`/deliveries/tasks/${dispatchTaskId}/messages`),
  postDeliveryMessage: (dispatchTaskId, payload) =>
    httpClient.post(`/deliveries/tasks/${dispatchTaskId}/messages`, payload),

  // Admin platform-wide announcements
  getAnnouncements: (params) => httpClient.get('/announcements', { params }),
  broadcastAnnouncement: (payload) => httpClient.post('/announcements', payload),

  // Future Spring WebSocket / STOMP endpoints
  wsTopics: {
    endpoint: WS_BASE_URL,
    userNotifications: '/user/queue/notifications',
    reportThread: (reportId) => `/topic/reports/${reportId}`,
    ngoThread: (ngoReqId) => `/topic/ngo-requests/${ngoReqId}`,
    deliveryThread: (taskId) => `/topic/dispatch-tasks/${taskId}`,
    announcements: '/topic/announcements',
  },
}
