import { Link } from 'react-router-dom'
import { ShieldOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { ROLE_DASHBOARD_ROUTES } from '../../utils/constants'

export default function UnauthorizedPage() {
  const { user } = useAuth()

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 border border-rose-200">
        <ShieldOff className="h-7 w-7" />
      </div>
      <h2 className="text-2xl font-extrabold text-slate-900">Access Restricted (403)</h2>
      <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
        Your current role (<strong>{user?.role || 'Guest'}</strong>) is not permitted to view this
        stakeholder workspace. Note that production authorization is enforced by Spring Security on the backend.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {user?.role && (
          <Link
            to={ROLE_DASHBOARD_ROUTES[user.role] || '/'}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Return to {user.role} Dashboard
          </Link>
        )}
        <Link
          to="/login"
          className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Sign In with Another Role
        </Link>
      </div>
    </div>
  )
}
