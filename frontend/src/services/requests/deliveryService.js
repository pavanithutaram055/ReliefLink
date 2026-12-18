import httpClient from '../api/httpClient'

export const deliveryService = {
  getDeliveryPlans: (params) => httpClient.get('/deliveries/plans', { params }),
  createDeliveryPlan: (payload) => httpClient.post('/deliveries/plans', payload),

  getDispatchTasks: (params) => httpClient.get('/deliveries/tasks', { params }),
  createDispatchTask: (payload) => httpClient.post('/deliveries/tasks', payload),
  assignVolunteer: (taskId, volunteerId) =>
    httpClient.post(`/deliveries/tasks/${taskId}/assign`, { volunteer_id: volunteerId }),
  updateDispatchStatus: (taskId, payload) =>
    httpClient.patch(`/dispatches/${taskId}/status`, payload),

  getAssignments: () => httpClient.get('/deliveries/assignments'),
  respondToAssignment: (assignmentId, payload) =>
    httpClient.patch(`/deliveries/assignments/${assignmentId}`, payload),

  getDeliveryProofs: (params) => httpClient.get('/deliveries/proofs', { params }),
  uploadDeliveryProof: (taskId, payload) =>
    httpClient.post(`/deliveries/tasks/${taskId}/proofs`, payload),
  confirmDelivery: (taskId, payload) =>
    httpClient.post(`/dispatches/${taskId}/confirm-delivery`, payload),
  verifyDeliveryProof: (proofId, payload) =>
    httpClient.patch(`/deliveries/proofs/${proofId}/verify`, payload),
}
