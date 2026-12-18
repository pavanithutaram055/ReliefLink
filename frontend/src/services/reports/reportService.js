import httpClient from '../api/httpClient'

export const reportService = {
  getFulfilmentReport: () => httpClient.get('/reports/fulfilment'),
  getPublicOverview: () => httpClient.get('/public/overview'),
  getHealth: () => httpClient.get('/health'),
}
