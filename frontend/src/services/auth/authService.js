import httpClient from '../api/httpClient'

/**
 * Auth API Service — Maps to future com.sample.backend.controllers.AuthController
 * Status: AWAITING BACKEND IMPLEMENTATION (Spring Security + JWT)
 */
export const authService = {
  // POST /api/auth/login -> { accessToken, user }
  login: (credentials) => httpClient.post('/auth/login', credentials),

  // POST /api/auth/register -> creates users + role-specific profile
  register: (payload) => httpClient.post('/auth/register', payload),

  // POST /api/auth/forgot-password
  requestPasswordReset: (email) => httpClient.post('/auth/forgot-password', { email }),

  // GET /api/auth/me -> returns authenticated user & account_status
  getCurrentUser: () => httpClient.get('/auth/me'),

  // POST /api/auth/logout
  logout: () => httpClient.post('/auth/logout'),
}
