import httpClient from '../api/httpClient'

/**
 * Beneficiaries & Beneficiary Distributions API Service
 * Maps to: BeneficiaryController
 * Tables: beneficiaries, beneficiary_distributions
 * Status: AWAITING BACKEND IMPLEMENTATION
 */
export const beneficiaryService = {
  getBeneficiaries: (params) => httpClient.get('/beneficiaries', { params }),
  createBeneficiary: (payload) => httpClient.post('/beneficiaries', payload),
  getDistributions: (params) => httpClient.get('/beneficiaries/distributions', { params }),
  createDistribution: (payload) => httpClient.post('/beneficiaries/distributions', payload),
  approveDistribution: (id, payload) =>
    httpClient.patch(`/beneficiaries/distributions/${id}/verify`, payload),
}
