/**
 * ReliefLink Domain Constants & Status Enums
 * Strictly aligned with ReliefLink/database/schema.sql (24 unique MySQL tables).
 * Note: Exact workflow transitions remain configurable pending Spring Boot backend business logic.
 */

export const IS_DEV_MOCK_MODE =
  String(import.meta.env.VITE_USE_MOCK_DATA).toLowerCase() === 'true'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

export const WS_BASE_URL =
  import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:8080/ws'

// Matches users.role ENUM('ADMIN','USER','VOLUNTEER','NGO','COORDINATOR')
export const ROLES = {
  ADMIN: 'ADMIN',
  USER: 'USER',
  VOLUNTEER: 'VOLUNTEER',
  NGO: 'NGO',
  COORDINATOR: 'COORDINATOR',
}

export const ROLE_LABELS = {
  ADMIN: 'Admin',
  USER: 'Citizen / Beneficiary',
  VOLUNTEER: 'Volunteer',
  NGO: 'Partner Organisation (NGO)',
  COORDINATOR: 'Field Controller',
}

export const ROLE_DASHBOARD_ROUTES = {
  ADMIN: '/admin',
  USER: '/user',
  VOLUNTEER: '/volunteer',
  NGO: '/ngo',
  COORDINATOR: '/coordinator',
}

// Matches users.account_status ENUM('PENDING','VERIFIED','REJECTED','BLOCKED')
export const ACCOUNT_STATUS = {
  PENDING: 'PENDING',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED',
  BLOCKED: 'BLOCKED',
}

// Matches need_reports.report_status (VARCHAR(30) DEFAULT 'PENDING')
export const REPORT_STATUS = {
  PENDING: 'PENDING',
  AWAITING_VERIFICATION: 'AWAITING_VERIFICATION',
  INFO_REQUESTED: 'INFO_REQUESTED',
  VERIFIED: 'VERIFIED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  ONGOING: 'ONGOING',
  COMPLETED: 'COMPLETED',
  FLAGGED_DUPLICATE: 'FLAGGED_DUPLICATE',
}

export const DELIVERY_UPDATE_TYPES = [
  { value: 'PROGRESS_UPDATE', label: 'Delivery Progress Update' },
  { value: 'DELAY_OR_DIFFICULTY', label: 'Report Delay / Difficulty' },
  { value: 'REQUEST_RESOURCES', label: 'Request Additional Resources / Backup' },
  { value: 'LOCATION_INACCESSIBLE', label: 'Location Inaccessible / Blocked' },
  { value: 'SHARE_PHOTO', label: 'Share Field / Delivery Photo' },
  { value: 'CONFIRM_DELIVERY', label: 'Confirm Successful Handover' },
]

export const COORDINATOR_INSTRUCTION_TYPES = [
  { value: 'DELIVERY_INSTRUCTION', label: 'Delivery Instruction' },
  { value: 'LOCATION_UPDATE', label: 'Location / Route Guidance' },
  { value: 'PRIORITY_CHANGE', label: 'Priority Escalation' },
  { value: 'EMERGENCY_UPDATE', label: 'Emergency / Weather Advisory' },
  { value: 'CORRECTION_REQUESTED', label: 'Proof Correction Request' },
]

export const REPORT_STATUS_FLOW = [
  'PENDING',
  'AWAITING_VERIFICATION',
  'VERIFIED',
  'APPROVED',
  'ONGOING',
  'COMPLETED',
]

// Matches affected_areas.severity_level & severity_assessments.severity_level
export const SEVERITY_LEVELS = {
  LOW: 'LOW',
  MODERATE: 'MODERATE',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
}

// Matches volunteer_profiles.availability
export const VOLUNTEER_AVAILABILITY = {
  AVAILABLE: 'AVAILABLE',
  ON_TASK: 'ON_TASK',
  UNAVAILABLE: 'UNAVAILABLE',
}

// Matches report_matches.review_status
export const MATCH_REVIEW_STATUS = {
  PENDING: 'PENDING',
  UNDER_INVESTIGATION: 'UNDER_INVESTIGATION',
  CONFIRMED_DUPLICATE: 'CONFIRMED_DUPLICATE',
  DISMISSED: 'DISMISSED',
}

// Matches ngo_resource_requests.response_status & coordinator_decision
export const NGO_RESPONSE_STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  PARTIALLY_ACCEPTED: 'PARTIALLY_ACCEPTED',
  REJECTED: 'REJECTED',
}

export const COORDINATOR_DECISION = {
  AWAITING_REVIEW: 'AWAITING_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
}

// Matches dispatch_tasks.task_status
export const DISPATCH_TASK_STATUS = {
  OFFERED: 'OFFERED',
  ACCEPTED: 'ACCEPTED',
  IN_TRANSIT: 'IN_TRANSIT',
  DELIVERED: 'DELIVERED',
  DECLINED: 'DECLINED',
  VERIFIED: 'VERIFIED',
}

// Matches weather_observations.warning_level (IMD color-coded scale)
export const IMD_WARNING_LEVELS = {
  GREEN: 'GREEN',
  YELLOW: 'YELLOW',
  ORANGE: 'ORANGE',
  RED: 'RED',
}

export const RESOURCE_UNITS = [
  'Packets',
  'Liters',
  'Kits',
  'Kg',
  'Boxes',
  'Units',
  'Tents',
  'Blankets',
]

export const DISASTER_TYPES = [
  'Flood',
  'Cyclone',
  'Landslide',
  'Earthquake',
  'Heatwave',
  'Drought',
  'Urban Flooding',
]

// Severity Assessment 6-factor weights matching severity_assessments columns
export const SEVERITY_CRITERIA = [
  { key: 'life_threat_score', label: 'Life Threat Risk', max: 25, hint: 'Immediate danger to life, trapped households, rising water' },
  { key: 'food_water_score', label: 'Food & Water Scarcity', max: 20, hint: 'Drinking water contamination, days without rations' },
  { key: 'families_score', label: 'Affected Families Scale', max: 15, hint: 'Estimated household count and vulnerable members' },
  { key: 'medical_shelter_score', label: 'Medical & Shelter Need', max: 15, hint: 'Injuries, chronic patients, collapsed shelters' },
  { key: 'accessibility_score', label: 'Road & Access Cut-Off', max: 15, hint: 'Submerged roads, bridge collapse, boat/airdrop need' },
  { key: 'time_sensitivity_score', label: 'Time Sensitivity', max: 10, hint: 'Forecasted deterioration or IMD red/orange warning' },
]

export function computeSeverityLevel(totalScore) {
  if (totalScore >= 75) return SEVERITY_LEVELS.CRITICAL
  if (totalScore >= 55) return SEVERITY_LEVELS.HIGH
  if (totalScore >= 30) return SEVERITY_LEVELS.MODERATE
  return SEVERITY_LEVELS.LOW
}
