import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, Eye, EyeOff, FlaskConical, LogIn } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { IS_DEV_MOCK_MODE, ROLE_DASHBOARD_ROUTES, ROLE_LABELS, ROLES } from '../../utils/constants'
import { isValidEmail } from '../../utils/validators'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'

export default function LoginPage() {
  const { loginWithApi, enterDevPreview, authLoading } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }
    if (!password || password.length < 6) {
      setError('Please enter your password.')
      return
    }

    const result = await loginWithApi({ email, password })
    if (result.ok && result.user) {
      navigate(ROLE_DASHBOARD_ROUTES[result.user.role] || '/')
    } else {
      setError(result.error)
    }
  }

  function handleDevPreview(role) {
    const session = enterDevPreview(role)
    if (session) {
      navigate(ROLE_DASHBOARD_ROUTES[role])
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-extrabold text-slate-900">Sign in to ReliefLink</h2>
          <BackendPendingBadge label="Spring Security Pending" endpoint="POST /api/auth/login" />
        </div>
        <p className="text-xs text-slate-500">
          Access your Admin, Field Controller, Partner NGO, Volunteer, or Citizen console.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
          <div>
            <p className="font-semibold">Authentication Unavailable / Failed</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@organization.org"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-semibold text-slate-700">Password</label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPwd ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label={showPwd ? 'Hide password' : 'Show password'}
            >
              {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={authLoading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer"
        >
          <LogIn className="h-4 w-4" />
          {authLoading ? 'Contacting Auth API...' : 'Sign In (Production API)'}
        </button>
      </form>

      {/* Clearly isolated Development Preview Mode selector */}
      {IS_DEV_MOCK_MODE && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50/80 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
            <FlaskConical className="h-4 w-4 text-amber-700" />
            Development Preview Mode (No Credentials Required)
          </div>
          <p className="text-[11px] text-amber-900/90 leading-relaxed">
            Because Spring Security JWT login is not yet implemented on the backend, use this
            isolated preview launcher to inspect each stakeholder dashboard. Frontend route
            guards are for UX preview only and do not provide real security.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.values(ROLES).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => handleDevPreview(role)}
                className="rounded-xl border border-amber-300 bg-white px-3 py-2 text-left hover:border-emerald-500 hover:bg-emerald-50 transition cursor-pointer"
              >
                <p className="text-xs font-bold text-slate-900">{role}</p>
                <p className="text-[10px] text-slate-500 truncate">{ROLE_LABELS[role]}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="text-center text-xs text-slate-600">
        New to ReliefLink?{' '}
        <Link to="/register" className="font-bold text-emerald-700 hover:underline">
          Register as NGO, Field Controller, Volunteer, or Citizen
        </Link>
      </p>
    </div>
  )
}
