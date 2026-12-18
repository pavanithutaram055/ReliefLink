import { useState } from 'react'
import {
  AlertTriangle,
  BellRing,
  Megaphone,
  MessageSquare,
  Send,
  Truck,
  UserCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../../components/common/StatusBadge'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'
import { formatDateTime } from '../../utils/formatters'
import { ROLES } from '../../utils/constants'

const BROADCAST_ROLES = [
  ROLES.COORDINATOR,
  ROLES.NGO,
  ROLES.VOLUNTEER,
  ROLES.USER,
]

export default function AdminCommunicationsPage() {
  const { user } = useAuth()
  const {
    users,
    partnerOrganizations,
    needReports,
    affectedAreas,
    dispatchTasks,
    reportMessages,
    ngoMessages,
    deliveryMessages,
    adminAnnouncements,
    publishAdminAnnouncement,
  } = usePreviewData()
  const { addNotification, pushToast } = useNotifications()

  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [priority, setPriority] = useState('INFO')
  const [sendToAll, setSendToAll] = useState(true)
  const [selectedRoles, setSelectedRoles] = useState([ROLES.COORDINATOR, ROLES.VOLUNTEER])
  const [monitorTab, setMonitorTab] = useState('reports')

  // Platform-wide operational alert calculations
  const pendingNgos = partnerOrganizations.filter((o) => o.verification_status === 'PENDING')
  const pendingVols = users.filter((u) => u.role === 'VOLUNTEER' && u.account_status === 'PENDING')
  const criticalReports = needReports.filter((r) => {
    const area = affectedAreas.find((a) => a.id === r.affected_area_id)
    return area?.severity_level === 'CRITICAL' && r.report_status !== 'COMPLETED'
  })
  const unresolvedReports = needReports.filter((r) =>
    ['PENDING', 'AWAITING_VERIFICATION', 'INFO_REQUESTED', 'FLAGGED_DUPLICATE'].includes(
      r.report_status
    )
  )
  const troubledDeliveries = dispatchTasks.filter(
    (t) =>
      t.task_status === 'DECLINED' ||
      deliveryMessages.some(
        (m) =>
          m.dispatch_task_id === t.id &&
          ['DELAY_OR_DIFFICULTY', 'LOCATION_INACCESSIBLE', 'REQUEST_RESOURCES'].includes(
            m.message_type
          )
      )
  )

  function toggleRole(r) {
    setSelectedRoles((prev) =>
      prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]
    )
  }

  function handleBroadcast(e) {
    e.preventDefault()
    if (!title.trim() || !message.trim()) return
    const targets = sendToAll ? ['ALL'] : selectedRoles.length > 0 ? selectedRoles : ['ALL']

    publishAdminAnnouncement({
      title: title.trim(),
      message: message.trim(),
      targetRoles: targets,
      priority,
      admin: user,
    })

    addNotification({
      target_roles: targets,
      type: 'ADMIN_ANNOUNCEMENT',
      title: `[${priority}] ${title.trim()}`,
      message: message.trim(),
      sender_name: user.full_name,
      sender_role: 'ADMIN',
      related_request_id: null,
      related_report_code: 'BROADCAST',
      link: '/notifications',
    })

    pushToast({
      title: 'Announcement Broadcast Sent',
      message: `Delivered to ${targets.join(', ')} notification feeds and dashboard banners.`,
      variant: priority === 'URGENT' ? 'warning' : 'success',
    })

    setTitle('')
    setMessage('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Admin Communication &amp; Operational Alerts Monitor
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor critical alerts across all 5 roles, inspect active two-way threads, and broadcast announcements.
          </p>
        </div>
        <BackendPendingBadge endpoint="POST /api/announcements" />
      </div>

      {/* Operational Alert Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Link
          to="/admin/verifications"
          className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 hover:bg-amber-50 transition space-y-1"
        >
          <div className="flex items-center justify-between text-amber-800">
            <span className="text-[11px] font-bold uppercase">Pending Verifications</span>
            <UserCheck className="h-4 w-4" />
          </div>
          <p className="text-2xl font-extrabold text-amber-950">
            {pendingNgos.length} NGO / {pendingVols.length} Vol
          </p>
          <p className="text-[11px] text-amber-800">Awaiting Admin credential review →</p>
        </Link>

        <Link
          to="/admin/requests"
          className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 hover:bg-rose-50 transition space-y-1"
        >
          <div className="flex items-center justify-between text-rose-800">
            <span className="text-[11px] font-bold uppercase">Critical Area Reports</span>
            <AlertTriangle className="h-4 w-4" />
          </div>
          <p className="text-2xl font-extrabold text-rose-950">{criticalReports.length}</p>
          <p className="text-[11px] text-rose-800">Active reports in CRITICAL zones →</p>
        </Link>

        <Link
          to="/admin/requests"
          className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 hover:bg-sky-50 transition space-y-1"
        >
          <div className="flex items-center justify-between text-sky-800">
            <span className="text-[11px] font-bold uppercase">Unresolved Requests</span>
            <BellRing className="h-4 w-4" />
          </div>
          <p className="text-2xl font-extrabold text-sky-950">{unresolvedReports.length}</p>
          <p className="text-[11px] text-sky-800">Pending, Info Requested, or Flagged →</p>
        </Link>

        <Link
          to="/admin/operations"
          className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 hover:bg-orange-50 transition space-y-1"
        >
          <div className="flex items-center justify-between text-orange-800">
            <span className="text-[11px] font-bold uppercase">Delayed / Failed Deliveries</span>
            <Truck className="h-4 w-4" />
          </div>
          <p className="text-2xl font-extrabold text-orange-950">{troubledDeliveries.length}</p>
          <p className="text-[11px] text-orange-800">Declined, delayed, or blocked routes →</p>
        </Link>
      </div>

      {/* Broadcast Composer + Sent Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleBroadcast}
          className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              Send Platform-Wide or Role-Targeted Announcement
            </h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Announcement Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Cyclone Landfall Advisory — All Volunteer Teams"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              >
                <option value="INFO">INFO (Standard Notice)</option>
                <option value="WARNING">WARNING (Operational Alert)</option>
                <option value="URGENT">URGENT (Emergency Broadcast)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Audience</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSendToAll(true)}
                  className={`flex-1 rounded-xl border py-2 text-xs font-semibold cursor-pointer ${
                    sendToAll
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  All Users
                </button>
                <button
                  type="button"
                  onClick={() => setSendToAll(false)}
                  className={`flex-1 rounded-xl border py-2 text-xs font-semibold cursor-pointer ${
                    !sendToAll
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  Select Roles
                </button>
              </div>
            </div>
          </div>

          {!sendToAll && (
            <div className="flex flex-wrap gap-2">
              {BROADCAST_ROLES.map((r) => {
                const active = selectedRoles.includes(r)
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => toggleRole(r)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {r}
                  </button>
                )
              })}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Announcement Message *
            </label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write instructions, safety protocols, or platform updates..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            Publish Announcement
          </button>
        </form>

        {/* Active Broadcasts Log */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Broadcast History ({adminAnnouncements.length})
          </h2>
          <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
            {adminAnnouncements.map((a) => (
              <div key={a.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={a.priority} size="xs" />
                    <span className="font-bold text-slate-900">{a.title}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">{formatDateTime(a.created_at)}</span>
                </div>
                <p className="text-slate-600 leading-relaxed">{a.message}</p>
                <p className="text-[11px] text-slate-500">
                  Target: <strong>{a.target_roles.join(', ')}</strong> • By {a.sender_name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Platform-Wide Two-Way Conversation Monitor */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-emerald-600" />
            Platform-Wide Communication Monitor
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'reports', label: `Citizen/Vol ↔ Controller (${reportMessages.length})` },
              { id: 'ngos', label: `Controller ↔ NGO (${ngoMessages.length})` },
              { id: 'deliveries', label: `Controller ↔ Delivery (${deliveryMessages.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setMonitorTab(t.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  monitorTab === t.id
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
          {monitorTab === 'reports' &&
            [...reportMessages].reverse().map((m) => (
              <div key={m.id} className="py-3 text-xs flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link to={`/requests/${m.report_id}`} className="font-mono font-bold text-emerald-700 hover:underline">
                      {m.report_code}
                    </Link>
                    <span className="font-bold text-slate-900">{m.sender_name}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">{m.sender_role}</span>
                    <StatusBadge status={m.message_type} size="xs" />
                  </div>
                  <p className="text-slate-600">{m.message}</p>
                </div>
                <span className="text-[11px] text-slate-400">{formatDateTime(m.created_at)}</span>
              </div>
            ))}

          {monitorTab === 'ngos' &&
            [...ngoMessages].reverse().map((m) => (
              <div key={m.id} className="py-3 text-xs flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono font-bold text-indigo-700">NGO-REQ-{m.ngo_request_id}</span>
                    <span className="font-bold text-slate-900">{m.sender_name}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">{m.sender_role}</span>
                    <StatusBadge status={m.message_type} size="xs" />
                  </div>
                  <p className="text-slate-600">{m.message}</p>
                </div>
                <span className="text-[11px] text-slate-400">{formatDateTime(m.created_at)}</span>
              </div>
            ))}

          {monitorTab === 'deliveries' &&
            [...deliveryMessages].reverse().map((m) => (
              <div key={m.id} className="py-3 text-xs flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono font-bold text-sky-700">TASK-{m.dispatch_task_id}</span>
                    <span className="font-bold text-slate-900">{m.sender_name}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">{m.sender_role}</span>
                    <StatusBadge status={m.message_type} size="xs" />
                  </div>
                  <p className="text-slate-600">{m.message}</p>
                </div>
                <span className="text-[11px] text-slate-400">{formatDateTime(m.created_at)}</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}
