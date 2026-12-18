import httpClient from '../api/httpClient'

/**
 * Partner Organizations (NGO) API Service
 * Tables: partner_organizations
 * Status: AWAITING BACKEND IMPLEMENTATION
 */
export const organizationService = {
  getOrganizations: (params) => httpClient.get('/organizations', { params }),
  getOrganizationById: (id) => httpClient.get(`/organizations/${id}`),
  updateOrganizationProfile: (id, payload) => httpClient.put(`/organizations/${id}`, payload),
  uploadVerificationDocument: (id, formData) =>
    httpClient.post(`/organizations/${id}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  verifyOrganization: (id, payload) => httpClient.patch(`/organizations/${id}/verify`, payload),
}
