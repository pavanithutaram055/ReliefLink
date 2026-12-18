import { Bell, CheckCheck, ExternalLink, Radio, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useNotifications } from '../../context/NotificationContext'
import { useAuth } from '../../context/AuthContext'
import { formatDateTime } from '../../utils/formatters'

export default function NotificationDrawer({ open, onClose }) {
  const { user } = useAuth()
  const { getForRole, markAsRead, markAllAsRead } = useNotifications()
  const navigate = useNavigate()

  if (!open) return null
  const roleNotifs = getForRole(user?.role)

  function handleOpenNotification(n) {
    markAsRead(n.id)
    if (n.link) {
      onClose?.()
      navigate(n.link)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 bg-slate-50">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-emerald-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">Notifications &amp; Responses</h3>
              <p className="text-[11px] text-slate-500">
                Click any notification to open its related request or task
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center justify-between border-b border-slate-100 bg-amber-50/70 px-5 py-2 text-[11px] text-amber-900">
          <span className="inline-flex items-center gap-1.5">
            <Radio className="h-3.5 w-3.5 text-amber-600" />
            WebSocket real-time push ready for Spring Boot
          </span>
          <button
            type="button"
            onClick={() => markAllAsRead(user?.role)}
            className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {roleNotifs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No notifications for your role yet.
            </div>
          ) : (
            roleNotifs.map((n) => (
              <div
                key={n.id}
                onClick={() => handleOpenNotification(n)}
                className={`px-5 py-3.5 transition cursor-pointer ${
                  n.read ? 'bg-white' : 'bg-emerald-50/45'
                } hover:bg-slate-50`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {!n.read && <span className="h-2 w-2 rounded-full bg-emerald-600 shrink-0" />}
                    {n.related_report_code && (
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        {n.related_report_code}
                      </span>
                    )}
                    <p className="text-xs font-bold text-slate-900">{n.title}</p>
                  </div>
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{n.message}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>
                    From: <strong className="text-slate-700">{n.sender_name || 'System'}</strong>{' '}
                    ({n.sender_role || 'SYSTEM'})
                  </span>
                  <span className="text-slate-400">{formatDateTime(n.created_at)}</span>
                </div>
                {n.link && (
                  <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    Open Related Record <ExternalLink className="h-3 w-3" />
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={() => {
              onClose?.()
              navigate('/notifications')
            }}
            className="block w-full rounded-xl border border-slate-300 bg-white py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            View All Notifications
          </button>
        </div>
      </div>
    </div>
  )
}
