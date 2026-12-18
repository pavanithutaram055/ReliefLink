import httpClient from '../api/httpClient'

/**
 * Need Reports, Evidence, Verification & Duplicate Matches API Service
 * Maps to: NeedReportController
 * Tables: need_reports, report_evidence, report_matches, report_verifications
 * MongoDB: ReportAnalysisDocument
 * Status: AWAITING BACKEND IMPLEMENTATION
 */
export const needReportService = {
  getReports: (params) => httpClient.get('/need-reports', { params }),
  getReportById: (id) => httpClient.get(`/need-reports/${id}`),
  createReport: (payload) => httpClient.post('/need-reports', payload),
  uploadEvidence: (reportId, formData) =>
    httpClient.post(`/need-reports/${reportId}/evidence`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  submitVerification: (reportId, payload) =>
    httpClient.post(`/need-reports/${reportId}/verifications`, payload),
  getDuplicateMatches: (params) => httpClient.get('/need-reports/matches', { params }),
  reviewDuplicateMatch: (matchId, payload) =>
    httpClient.patch(`/need-reports/matches/${matchId}`, payload),
  reportDiscrepancy: (payload) => httpClient.post('/need-reports/discrepancies', payload),
}
