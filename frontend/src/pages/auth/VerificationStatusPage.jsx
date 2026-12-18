import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, ShieldAlert, XCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import StatusBadge from '../../components/common/StatusBadge'
import { formatDateTime } from '../../utils/formatters'
import { ACCOUNT_STATUS, IS_DEV_MOCK_MODE, ROLE_DASHBOARD_ROUTES } from '../../utils/constants'

export default function VerificationStatusPage() {
  const { user, updateCurrentUserLocally } = useAuth()
  const { verificationRecords } = usePreviewData()

  const status = user?.account_status || ACCOUNT_STATUS.PENDING
  const myRecords = verificationRecords.filter((r) => r.user_id === user?.id)

  const statusConfig = {
    VERIFIED: {
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
      heading: 'Account Verified & Active',
      desc: 'Your credentials have been verified by the ReliefLink Admin team. Full role capabilities are enabled.',
    },
    PENDING: {
      icon: Clock,
      color: 'text-amber-700 bg-amber-50 border-amber-200',
      heading: 'Verification Pending Admin Review',
      desc: 'Your registration details and uploaded documents are currently under review. You will be notified once approved.',
    },
    REJECTED: {
      icon: XCircle,
      color: 'text-rose-700 bg-rose-50 border-rose-200',
      heading: 'Registration Rejected',
      desc: 'Your registration was declined by the Admin reviewer. Inspect the recorded verification remarks below before re-applying.',
    },
    BLOCKED: {
      icon: ShieldAlert,
      color: 'text-rose-900 bg-rose-100 border-rose-300',
      heading: 'Account Suspended / Blocked',
      desc: 'This account has been suspended pending compliance investigation. Contact ReliefLink Administration.',
    },
  }[status] || {}

  const Icon = statusConfig.icon || Clock

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      <div className={`rounded-2xl border p-5 flex items-start gap-4 ${statusConfig.color}`}>
        <Icon className="h-7 w-7 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold">{statusConfig.heading}</h2>
            <StatusBadge status={status} />
          </div>
          <p className="text-xs leading-relaxed opacity-90">{statusConfig.desc}</p>
        </div>
      </div>

      {user && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs grid grid-cols-2 gap-3">
          <div>
            <p className="text-slate-500">Account Holder</p>
            <p className="font-semibold text-slate-900">{user.full_name}</p>
          </div>
          <div>
            <p className="text-slate-500">Assigned Role</p>
            <p className="font-semibold text-slate-900">{user.role}</p>
          </div>
          <div>
            <p className="text-slate-500">Email</p>
            <p className="font-semibold text-slate-900">{user.email}</p>
          </div>
          <div>
            <p className="text-slate-500">Account Status</p>
            <p className="font-mono font-semibold text-slate-900">{status}</p>
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Verification Audit Records (<code className="font-mono">verification_records</code>)
        </h3>
        {myRecords.length === 0 ? (
          <p className="text-xs text-slate-500 italic">
            No Admin verification decisions recorded yet.
          </p>
        ) : (
          <div className="space-y-2">
            {myRecords.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-800">{rec.verification_type}</span>
                  <StatusBadge status={rec.status} size="xs" />
                </div>
                <p className="text-slate-600">{rec.remarks}</p>
                <p className="text-[11px] text-slate-400">{formatDateTime(rec.verified_at)}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {IS_DEV_MOCK_MODE && user && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 space-y-2">
          <p className="text-[11px] font-bold text-amber-900">
            Dev Preview: Simulate Account Status Screen
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.values(ACCOUNT_STATUS).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => updateCurrentUserLocally({ account_status: st })}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                  status === st
                    ? 'bg-amber-600 text-white'
                    : 'bg-white border border-amber-300 text-amber-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Link
          to="/login"
          className="text-xs font-semibold text-slate-600 hover:text-emerald-700"
        >
          Switch Account / Sign In
        </Link>
        {user && status === ACCOUNT_STATUS.VERIFIED && (
          <Link
            to={ROLE_DASHBOARD_ROUTES[user.role] || '/'}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition"
          >
            Continue to {user.role} Dashboard
          </Link>
        )}
      </div>
    </div>
  )
}
