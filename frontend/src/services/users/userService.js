import httpClient from '../api/httpClient'

/**
 * Users & Verification API Service — Maps to UserController & VolunteerController
 * Tables: users, volunteer_profiles, coordinator_profiles, verification_records
 * Status: AWAITING BACKEND IMPLEMENTATION
 */
export const userService = {
  getAllUsers: (params) => httpClient.get('/users', { params }),
  getUserById: (id) => httpClient.get(`/users/${id}`),
  updateAccountStatus: (id, payload) => httpClient.patch(`/users/${id}/status`, payload),
  getVerificationRecords: (userId) =>
    httpClient.get(userId ? `/verifications/user/${userId}` : '/verifications'),
  submitVerificationDecision: (payload) => httpClient.post('/verifications', payload),

  // Volunteer profile endpoints (VolunteerController)
  getVolunteers: (params) => httpClient.get('/volunteers', { params }),
  updateVolunteerProfile: (id, payload) => httpClient.put(`/volunteers/${id}`, payload),
  updateVolunteerAvailability: (id, availability) =>
    httpClient.patch(`/volunteers/${id}/availability`, { availability }),

  // Coordinator profile endpoints
  getCoordinators: () => httpClient.get('/coordinators'),
  updateCoordinatorProfile: (id, payload) => httpClient.put(`/coordinators/${id}`, payload),
}
