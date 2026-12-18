import { CheckCircle2, Clock, ShieldAlert, Truck, XCircle } from 'lucide-react'
import { formatDateTime } from '../../utils/formatters'
import StatusBadge from '../common/StatusBadge'

/**
 * Chronological multi-stakeholder transparency timeline for ReliefLink requests.
 * Displays recorded milestones without exposing restricted beneficiary PII.
 */
export default function ActivityTimeline({ events = [] }) {
  if (!events.length) {
    return (
      <p className="text-xs text-slate-500 italic">
        No recorded lifecycle activities yet.
      </p>
    )
  }

  const getIcon = (kind) => {
    switch (kind) {
      case 'verified':
      case 'completed':
        return { Icon: CheckCircle2, bg: 'bg-emerald-100 text-emerald-700 border-emerald-200' }
      case 'rejected':
      case 'duplicate':
        return { Icon: XCircle, bg: 'bg-rose-100 text-rose-700 border-rose-200' }
      case 'dispatch':
        return { Icon: Truck, bg: 'bg-indigo-100 text-indigo-700 border-indigo-200' }
      case 'warning':
        return { Icon: ShieldAlert, bg: 'bg-amber-100 text-amber-700 border-amber-200' }
      default:
        return { Icon: Clock, bg: 'bg-sky-100 text-sky-700 border-sky-200' }
    }
  }

  return (
    <ol className="relative border-l-2 border-slate-200 ml-3 space-y-5">
      {events.map((ev, idx) => {
        const { Icon, bg } = getIcon(ev.kind)
        return (
          <li key={ev.id || idx} className="ml-6">
            <span
              className={`absolute -left-[13px] flex h-6 w-6 items-center justify-center rounded-full border ${bg}`}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900">{ev.title}</p>
                  {ev.status && <StatusBadge status={ev.status} size="xs" />}
                </div>
                <time className="text-[11px] font-medium text-slate-500">
                  {formatDateTime(ev.timestamp)}
                </time>
              </div>
              {ev.actor && (
                <p className="mt-1 text-xs font-medium text-slate-600">
                  Recorded by: <span className="text-slate-800">{ev.actor}</span>
                </p>
              )}
              {ev.details && (
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{ev.details}</p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
