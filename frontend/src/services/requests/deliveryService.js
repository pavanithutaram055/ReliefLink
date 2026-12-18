import httpClient from '../api/httpClient'

/**
 * Delivery Plans, Dispatch Tasks, Assignments & Delivery Proofs API Service
 * Maps to: DeliveryController
 * Tables: delivery_plans, dispatch_tasks, dispatch_assignments, delivery_proofs
 * Status: AWAITING BACKEND IMPLEMENTATION
 */
export const deliveryService = {
  getDeliveryPlans: (params) => httpClient.get('/deliveries/plans', { params }),
  createDeliveryPlan: (payload) => httpClient.post('/deliveries/plans', payload),

  getDispatchTasks: (params) => httpClient.get('/deliveries/tasks', { params }),
  createDispatchTask: (payload) => httpClient.post('/deliveries/tasks', payload),
  assignVolunteer: (taskId, volunteerId) =>
    httpClient.post(`/deliveries/tasks/${taskId}/assign`, { volunteer_id: volunteerId }),
  respondToAssignment: (assignmentId, payload) =>
    httpClient.patch(`/deliveries/assignments/${assignmentId}`, payload),

  getDeliveryProofs: (params) => httpClient.get('/deliveries/proofs', { params }),
  uploadDeliveryProof: (taskId, formData) =>
    httpClient.post(`/deliveries/tasks/${taskId}/proofs`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  verifyDeliveryProof: (proofId, payload) =>
    httpClient.patch(`/deliveries/proofs/${proofId}/verify`, payload),
}
