import httpClient from '../api/httpClient'

export const needReportService = {
  getReports: (params) => httpClient.get('/need-reports', { params }),
  getReportById: (id) => httpClient.get(`/need-reports/${id}`),
  createReport: (payload) => httpClient.post('/need-reports', payload),
  updateReportStatus: (id, payload) => httpClient.patch(`/need-reports/${id}/status`, payload),
  getAllEvidence: () => httpClient.get('/need-reports/evidence'),
  uploadEvidence: (reportId, formData) =>
    httpClient.post(`/need-reports/${reportId}/evidence`, formData),
  getAllVerifications: () => httpClient.get('/need-reports/verifications'),
  submitVerification: (reportId, payload) =>
    httpClient.post(`/need-reports/${reportId}/verifications`, payload),
  getDuplicateMatches: (params) => httpClient.get('/need-reports/matches', { params }),
  reviewDuplicateMatch: (matchId, payload) =>
    httpClient.patch(`/need-reports/matches/${matchId}`, payload),
  getDiscrepancies: () => httpClient.get('/need-reports/discrepancies'),
  reportDiscrepancy: (payload) => httpClient.post('/need-reports/discrepancies', payload),
}
