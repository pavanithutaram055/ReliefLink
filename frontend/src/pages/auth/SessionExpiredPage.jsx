import { Link } from 'react-router-dom'
import { ClockAlert } from 'lucide-react'

export default function SessionExpiredPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-200">
        <ClockAlert className="h-7 w-7" />
      </div>
      <h2 className="text-2xl font-extrabold text-slate-900">Session Expired</h2>
      <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
        Your ReliefLink authentication session has expired or returned HTTP 401. Please sign in
        again to resume humanitarian coordination tasks.
      </p>
      <Link
        to="/login"
        className="inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
      >
        Sign In Again
      </Link>
    </div>
  )
}
