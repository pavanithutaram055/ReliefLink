import { humanizeStatus } from '../../utils/formatters'

const STATUS_STYLES = {
  // Positive / Verified / Completed
  VERIFIED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  APPROVED: 'bg-teal-50 text-teal-700 border-teal-200',
  ACCEPTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  COMPLETED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  DELIVERED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  FULFILLED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CONFIRMED: 'bg-teal-50 text-teal-700 border-teal-200',
  AVAILABLE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  RESOLVED: 'bg-slate-100 text-slate-700 border-slate-300',
  DISMISSED: 'bg-slate-100 text-slate-600 border-slate-300',
  GREEN: 'bg-emerald-50 text-emerald-700 border-emerald-300',
  LOW: 'bg-emerald-50 text-emerald-700 border-emerald-200',

  // Active / In Progress / Info
  ONGOING: 'bg-sky-50 text-sky-700 border-sky-200',
  IN_PROGRESS: 'bg-sky-50 text-sky-700 border-sky-200',
  IN_TRANSIT: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  DISPATCHED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  ON_TASK: 'bg-sky-50 text-sky-700 border-sky-200',
  ACTIVE: 'bg-sky-50 text-sky-700 border-sky-200',
  MONITORING: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  PLANNED: 'bg-slate-100 text-slate-700 border-slate-200',
  OFFERED: 'bg-violet-50 text-violet-700 border-violet-200',

  // Pending / Attention / Moderate
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  AWAITING_VERIFICATION: 'bg-amber-50 text-amber-800 border-amber-200',
  INFO_REQUESTED: 'bg-amber-100 text-amber-900 border-amber-300',
  CORRECTION_REQUESTED: 'bg-orange-100 text-orange-900 border-orange-300',
  REVISED: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  AWAITING_REVIEW: 'bg-amber-50 text-amber-800 border-amber-200',
  PARTIALLY_FULFILLED: 'bg-amber-50 text-amber-800 border-amber-200',
  PARTIALLY_ACCEPTED: 'bg-amber-50 text-amber-800 border-amber-200',
  UNDER_INVESTIGATION: 'bg-amber-100 text-amber-900 border-amber-300',
  UNDER_REVIEW: 'bg-amber-50 text-amber-800 border-amber-200',
  LOW_STOCK: 'bg-amber-50 text-amber-800 border-amber-200',
  OPEN: 'bg-amber-50 text-amber-800 border-amber-200',
  MODERATE: 'bg-amber-50 text-amber-800 border-amber-200',
  MEDIUM: 'bg-amber-50 text-amber-800 border-amber-200',
  WARNING: 'bg-amber-100 text-amber-900 border-amber-300',
  INFO: 'bg-sky-50 text-sky-700 border-sky-200',
  URGENT: 'bg-rose-100 text-rose-900 border-rose-400',
  YELLOW: 'bg-yellow-50 text-yellow-800 border-yellow-300',

  // High / Orange
  HIGH: 'bg-orange-50 text-orange-800 border-orange-300',
  ORANGE: 'bg-orange-100 text-orange-900 border-orange-300',

  // Critical / Red / Rejected / Flagged
  CRITICAL: 'bg-rose-100 text-rose-800 border-rose-300',
  RED: 'bg-rose-100 text-rose-900 border-rose-400',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  BLOCKED: 'bg-rose-100 text-rose-900 border-rose-300',
  DECLINED: 'bg-rose-50 text-rose-700 border-rose-200',
  FLAGGED: 'bg-rose-100 text-rose-800 border-rose-300',
  FLAGGED_DUPLICATE: 'bg-rose-100 text-rose-800 border-rose-300',
  CONFIRMED_DUPLICATE: 'bg-rose-100 text-rose-900 border-rose-400',
  UNAVAILABLE: 'bg-slate-100 text-slate-600 border-slate-300',
}

export default function StatusBadge({ status, label, size = 'sm' }) {
  const key = String(status || '').toUpperCase()
  const style = STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200'
  const sizeClass =
    size === 'xs'
      ? 'px-2 py-0.5 text-[11px]'
      : size === 'md'
        ? 'px-3 py-1 text-xs'
        : 'px-2.5 py-0.5 text-xs'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${style} ${sizeClass}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {label || humanizeStatus(status)}
    </span>
  )
}
