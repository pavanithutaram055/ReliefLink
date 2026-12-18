import { useState } from 'react'
import { Megaphone, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import StatusBadge from '../common/StatusBadge'
import { formatDateTime } from '../../utils/formatters'

export default function AdminAnnouncementBanner() {
  const { user } = useAuth()
  const { adminAnnouncements } = usePreviewData()
  const [dismissedIds, setDismissedIds] = useState([])

  if (!user) return null

  const relevant = adminAnnouncements.filter(
    (a) =>
      !dismissedIds.includes(a.id) &&
      (a.target_roles.includes('ALL') || a.target_roles.includes(user.role))
  )

  if (relevant.length === 0) return null
  const latest = relevant[0]

  const isUrgent = latest.priority === 'URGENT'

  return (
    <div
      className={`border-b px-4 sm:px-6 py-2.5 text-xs ${
        isUrgent
          ? 'bg-rose-50 border-rose-200 text-rose-950'
          : 'bg-sky-50 border-sky-200 text-sky-950'
      }`}
    >
      <div className="mx-auto max-w-screen-2xl flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Megaphone
            className={`h-4 w-4 shrink-0 mt-0.5 ${
              isUrgent ? 'text-rose-600' : 'text-sky-600'
            }`}
          />
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={latest.priority} size="xs" />
              <span className="font-bold">{latest.title}</span>
              <span className="text-[11px] opacity-70">
                — {latest.sender_name} ({latest.sender_role}) • {formatDateTime(latest.created_at)}
              </span>
            </div>
            <p className="opacity-90 leading-relaxed">{latest.message}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDismissedIds((prev) => [...prev, latest.id])}
          className="rounded-lg p-1 opacity-60 hover:opacity-100 cursor-pointer shrink-0"
          aria-label="Dismiss announcement"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
