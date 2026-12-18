export function formatDateTime(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export function formatDate(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d)
}

export function formatCoords(lat, lng) {
  if (lat === null || lat === undefined || lng === null || lng === undefined) return 'Not pinned'
  return `${Number(lat).toFixed(4)}° N, ${Number(lng).toFixed(4)}° E`
}

export function formatQuantity(qty, unit = '') {
  if (qty === null || qty === undefined) return '—'
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(Number(qty))
  return unit ? `${formatted} ${unit}` : formatted
}

export function maskPhone(phone) {
  if (!phone) return 'Restricted'
  const clean = String(phone).trim()
  if (clean.length <= 4) return '••••'
  return `${clean.slice(0, 3)}••••${clean.slice(-3)}`
}

export function humanizeStatus(status) {
  if (!status) return 'Unknown'
  return String(status)
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export function generateReportCode(existingCount = 0) {
  const year = new Date().getFullYear()
  const seq = String(existingCount + 101).padStart(4, '0')
  return `RL-${year}-${seq}`
}
