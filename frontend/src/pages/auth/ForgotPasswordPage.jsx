import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import { isValidEmail } from '../../utils/validators'
import { authService } from '../../services/auth/authService'
import { IS_DEV_MOCK_MODE } from '../../utils/constants'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!isValidEmail(email)) {
      setError('Enter a valid registered email address.')
      return
    }
    setLoading(true)
    if (IS_DEV_MOCK_MODE) {
      setSent(true)
      setLoading(false)
      return
    }
    try {
      await authService.requestPasswordReset(email)
      setSent(true)
    } catch (err) {
      setError(err?.friendlyMessage || 'Password reset endpoint is awaiting backend implementation.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-extrabold text-slate-900">Reset Password</h2>
        <BackendPendingBadge endpoint="POST /api/auth/forgot-password" />
      </div>
      <p className="text-xs text-slate-500">
        Enter your registered email to request a secure password recovery link once backend mail services are active.
      </p>

      {sent ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-2 text-xs text-emerald-900">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Reset Request Submitted
          </div>
          <p>
            If an account exists for <strong>{email}</strong>, a time-limited password reset token has been generated.
          </p>
          <Link to="/reset-password" className="inline-block font-bold text-emerald-700 underline pt-1">
            Proceed to Enter Reset Token →
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Registered Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@organization.org"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition cursor-pointer"
          >
            <Mail className="h-4 w-4" />
            {loading ? 'Sending...' : 'Request Password Reset'}
          </button>
        </form>
      )}

      <Link
        to="/login"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Sign In
      </Link>
    </div>
  )
}
