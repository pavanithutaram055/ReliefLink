export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())
}

export function isValidPhone(phone) {
  if (!phone) return false
  return /^[+]?[0-9\s-]{8,15}$/.test(String(phone).trim())
}

export function validatePassword(password) {
  const val = String(password || '')
  if (val.length < 8) return 'Password must be at least 8 characters long.'
  if (!/[A-Z]/.test(val)) return 'Include at least one uppercase letter.'
  if (!/[0-9]/.test(val)) return 'Include at least one number.'
  return null
}

export function validateNeedReportForm(values) {
  const errors = {}
  if (!values.disaster_event_id) errors.disaster_event_id = 'Select an active disaster event.'
  if (!values.affected_area_id) errors.affected_area_id = 'Select an affected area.'
  if (!values.description || values.description.trim().length < 15) {
    errors.description = 'Provide a clear situation description (at least 15 characters).'
  }
  if (!values.estimated_families || Number(values.estimated_families) < 1) {
    errors.estimated_families = 'Estimated affected families must be at least 1.'
  }
  if (!values.address || values.address.trim().length < 5) {
    errors.address = 'Provide a specific location or landmark address.'
  }
  if (values.latitude === '' || values.longitude === '' || Number.isNaN(Number(values.latitude)) || Number.isNaN(Number(values.longitude))) {
    errors.coordinates = 'Pin the affected location on the map or enter valid coordinates.'
  }
  return errors
}

export function validateRegistrationForm(values) {
  const errors = {}
  if (!values.full_name || values.full_name.trim().length < 2) {
    errors.full_name = 'Full name is required.'
  }
  if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.'
  }
  const pwdError = validatePassword(values.password)
  if (pwdError) errors.password = pwdError
  if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }
  if (!isValidPhone(values.phone)) {
    errors.phone = 'Enter a valid phone number.'
  }
  if (values.role === 'NGO') {
    if (!values.organization_name?.trim()) errors.organization_name = 'Organisation name is required.'
    if (!values.registration_number?.trim()) errors.registration_number = 'Official registration number is required.'
    if (!values.address?.trim()) errors.address = 'Organisation office address is required.'
  }
  if (values.role === 'COORDINATOR') {
    if (!values.assigned_district?.trim()) errors.assigned_district = 'Target / assigned district is required.'
  }
  if (values.role === 'VOLUNTEER') {
    if (!values.skills?.trim()) errors.skills = 'Specify key field skills (e.g., First Aid, Logistics, Boat Ops).'
  }
  return errors
}
