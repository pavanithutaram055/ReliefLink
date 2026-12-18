import httpClient from '../api/httpClient'

export const resourceService = {
  getAidNeeds: (params) => httpClient.get('/resources/aid-needs', { params }),
  createAidNeed: (payload) => httpClient.post('/resources/aid-needs', payload),

  getResourceOffers: (params) => httpClient.get('/resources/offers', { params }),
  createResourceOffer: (payload) => httpClient.post('/resources/offers', payload),
  updateResourceOffer: (id, payload) => httpClient.put(`/resources/offers/${id}`, payload),

  getNgoRequests: (params) => httpClient.get('/resources/ngo-requests', { params }),
  getNgoRequestItems: () => httpClient.get('/resources/ngo-request-items'),
  createNgoRequest: (payload) => httpClient.post('/resources/ngo-requests', payload),
  respondToNgoRequest: (id, payload) =>
    httpClient.patch(`/resources/ngo-requests/${id}/respond`, payload),
  coordinatorReviewNgoRequest: (id, payload) =>
    httpClient.patch(`/resources/ngo-requests/${id}/coordinator-decision`, payload),

  getAllocations: (params) => httpClient.get('/resources/allocations', { params }),
  confirmAllocation: (payload) => httpClient.post('/resources/allocations', payload),
  allocateForNeed: (needId, payload) => httpClient.post(`/needs/${needId}/allocations`, payload),
}
