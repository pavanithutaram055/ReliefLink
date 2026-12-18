import { ROLES } from './constants'

/**
 * UI-LEVEL VISIBILITY HELPERS ONLY.
 * IMPORTANT: Frontend permission checks are strictly for UX and information hygiene.
 * Real authorization and data redaction MUST be enforced by Spring Security on the backend.
 */

export function canViewBeneficiaryContact(role) {
  return role === ROLES.ADMIN || role === ROLES.COORDINATOR
}

export function canVerifyReports(role) {
  return role === ROLES.COORDINATOR || role === ROLES.ADMIN
}

export function canApproveAccountRegistrations(role) {
  return role === ROLES.ADMIN
}

export function canManageNgoResources(role) {
  return role === ROLES.NGO
}

export function canSubmitNeedReport(role) {
  return role === ROLES.VOLUNTEER || role === ROLES.USER || role === ROLES.COORDINATOR
}

export function canAssignDispatchTasks(role) {
  return role === ROLES.COORDINATOR
}

export function canReviewDuplicates(role) {
  return role === ROLES.ADMIN || role === ROLES.COORDINATOR
}
