import httpClient from '../api/httpClient'

export const authService = {
  login: (credentials) => httpClient.post('/auth/login', credentials),
  register: (payload) => httpClient.post('/auth/register', payload),
  requestPasswordReset: (email) => httpClient.post('/auth/forgot-password', { email }),
  resetPassword: (payload) => httpClient.post('/auth/reset-password', payload),
  getCurrentUser: () => httpClient.get('/auth/me'),
  logout: () => httpClient.post('/auth/logout'),
}
