import { useState } from 'react'
import { Bell, CheckCheck, ExternalLink, Radio } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { formatDateTime } from '../../utils/formatters'
import EmptyState from '../../components/common/EmptyState'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'

export default function NotificationsPage() {
  const { user } = useAuth()
  const { getForRole, markAsRead, markAllAsRead } = useNotifications()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('ALL')

  const list = getForRole(user?.role)
  const visible = list.filter((n) => {
    if (filter === 'UNREAD') return !n.read
    if (filter === 'READ') return n.read
    return true
  })

  function handleClick(n) {
    markAsRead(n.id)
    if (n.link) navigate(n.link)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Notifications &amp; Two-Way Alerts</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Every submission, verification, clarification, NGO decision, volunteer assignment, delivery proof, and Admin announcement.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BackendPendingBadge label="REST + WebSocket Ready" endpoint="ws://.../ws" />
          <button
            type="button"
            onClick={() => markAllAsRead(user?.role)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <CheckCheck className="h-4 w-4 text-emerald-600" />
            Mark All Read
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900 flex items-center gap-2">
        <Radio className="h-4 w-4 text-amber-600 shrink-0" />
        <span>
          Click any notification to mark it read and open the linked request, NGO negotiation, or dispatch task.
        </span>
      </div>

      <div className="flex gap-2">
        {['ALL', 'UNREAD', 'READ'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              filter === tab
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab} ({tab === 'ALL' ? list.length : tab === 'UNREAD' ? list.filter((x) => !x.read).length : list.filter((x) => x.read).length})
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications in this view"
          description="You are caught up on all role-scoped operational alerts."
        />
      ) : (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          {visible.map((n) => (
            <div
              key={n.id}
              onClick={() => handleClick(n)}
              className={`p-4 sm:p-5 transition cursor-pointer ${
                n.read ? 'bg-white' : 'bg-emerald-50/40'
              } hover:bg-slate-50`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {!n.read && <span className="h-2 w-2 rounded-full bg-emerald-600" />}
                  {n.related_report_code && (
                    <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                      {n.related_report_code}
                    </span>
                  )}
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                    {n.type}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">{n.title}</h3>
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${
                      n.read ? 'bg-slate-100 text-slate-500' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {n.read ? 'Read' : 'Unread'}
                  </span>
                  <span className="text-slate-400">{formatDateTime(n.created_at)}</span>
                </div>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{n.message}</p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span>
                  Sender: <strong className="text-slate-800">{n.sender_name || 'ReliefLink System'}</strong>{' '}
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600">
                    {n.sender_role || 'SYSTEM'}
                  </span>
                </span>
                {n.link && (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    Open Related Request <ExternalLink className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
