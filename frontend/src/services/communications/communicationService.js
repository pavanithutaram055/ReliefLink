import httpClient from '../api/httpClient'
import { WS_BASE_URL } from '../../utils/constants'

export const communicationService = {
  getAllReportMessages: () => httpClient.get('/need-reports/messages'),
  getReportMessages: (reportId) => httpClient.get(`/need-reports/${reportId}/messages`),
  postReportMessage: (reportId, payload) =>
    httpClient.post(`/need-reports/${reportId}/messages`, payload),
  updateNeedReportOnClarification: (reportId, payload) =>
    httpClient.patch(`/need-reports/${reportId}/clarify`, payload),

  getAllNgoMessages: () => httpClient.get('/resources/ngo-requests/messages'),
  getNgoRequestMessages: (ngoRequestId) =>
    httpClient.get(`/resources/ngo-requests/${ngoRequestId}/messages`),
  postNgoRequestMessage: (ngoRequestId, payload) =>
    httpClient.post(`/resources/ngo-requests/${ngoRequestId}/messages`, payload),
  reviseNgoResourceRequest: (ngoRequestId, payload) =>
    httpClient.patch(`/resources/ngo-requests/${ngoRequestId}/revise`, payload),

  getAllDeliveryMessages: () => httpClient.get('/deliveries/tasks/messages'),
  getDeliveryMessages: (dispatchTaskId) =>
    httpClient.get(`/deliveries/tasks/${dispatchTaskId}/messages`),
  postDeliveryMessage: (dispatchTaskId, payload) =>
    httpClient.post(`/deliveries/tasks/${dispatchTaskId}/messages`, payload),

  getAnnouncements: (params) => httpClient.get('/announcements', { params }),
  broadcastAnnouncement: (payload) => httpClient.post('/announcements', payload),

  wsTopics: {
    endpoint: WS_BASE_URL,
    userNotifications: '/user/queue/notifications',
    reportThread: (reportId) => `/topic/reports/${reportId}`,
    ngoThread: (ngoReqId) => `/topic/ngo-requests/${ngoReqId}`,
    deliveryThread: (taskId) => `/topic/dispatch-tasks/${taskId}`,
    announcements: '/topic/announcements',
  },
}
