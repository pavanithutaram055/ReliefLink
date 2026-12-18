import httpClient from '../api/httpClient'
import { WS_BASE_URL } from '../../utils/constants'

/**
 * Notifications & Audit Events API Service
 * Prepared for future Spring Boot REST & WebSocket/STOMP integration.
 * Status: AWAITING BACKEND IMPLEMENTATION
 */
export const notificationService = {
  getNotifications: (params) => httpClient.get('/notifications', { params }),
  markAsRead: (id) => httpClient.patch(`/notifications/${id}/read`),
  markAllAsRead: () => httpClient.patch('/notifications/read-all'),
  getAuditLogs: (params) => httpClient.get('/audit-events', { params }),
  getWebSocketEndpoint: () => WS_BASE_URL,
}
