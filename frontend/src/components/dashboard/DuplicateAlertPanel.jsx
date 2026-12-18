import { AlertTriangle, CopyCheck, ExternalLink, History } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from '../common/StatusBadge'
import BackendPendingBadge from '../common/BackendPendingBadge'
import { formatDateTime, formatQuantity } from '../../utils/formatters'

/**
 * Displays backend-supplied duplicate matches (report_matches) and prior
 * beneficiary assistance history (beneficiary_distributions).
 * Does NOT execute fake client-side duplicate detection.
 */
export default function DuplicateAlertPanel({
  matches = [],
  priorDistributions = [],
  allReports = [],
  onReviewAction,
  canReview = false,
}) {
  if (!matches.length && !priorDistributions.length) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <CopyCheck className="h-5 w-5 text-emerald-600 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-emerald-900">
              No Duplicate Warnings Flagged
            </p>
            <p className="text-xs text-emerald-700">
              No overlapping records in <code className="font-mono">report_matches</code> or prior duplicate claims found for this entry.
            </p>
          </div>
        </div>
        <BackendPendingBadge label="Auto-Match Engine Pending" endpoint="ReportAnalysisMongoRepository" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {matches.length > 0 && (
        <div className="rounded-2xl border border-rose-300 bg-rose-50/70 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-rose-900">
              <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
              <h4 className="text-sm font-bold">
                Duplicate / Overlap Warning ({matches.length})
              </h4>
            </div>
            <BackendPendingBadge label="Displays Backend Match Results" endpoint="GET /api/need-reports/matches" />
          </div>

          <div className="space-y-3">
            {matches.map((m) => {
              const matched = allReports.find((r) => r.id === m.matched_report_id)
              return (
                <div
                  key={m.id}
                  className="rounded-xl border border-rose-200 bg-white p-3.5 text-xs space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-rose-800">
                        Similarity Score: {Number(m.similarity_score).toFixed(1)}%
                      </span>
                      <StatusBadge status={m.review_status} size="xs" />
                    </div>
                    {matched && (
                      <Link
                        to={`/requests/${matched.id}`}
                        className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                      >
                        Compare with {matched.report_code}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                  <p className="text-slate-700 leading-relaxed">{m.match_reason}</p>
                  {canReview && onReviewAction && m.review_status !== 'CONFIRMED_DUPLICATE' && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onReviewAction(m.id, 'CONFIRMED_DUPLICATE')}
                        className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 transition cursor-pointer"
                      >
                        Confirm Duplicate &amp; Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => onReviewAction(m.id, 'UNDER_INVESTIGATION')}
                        className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition cursor-pointer"
                      >
                        Mark Under Investigation
                      </button>
                      <button
                        type="button"
                        onClick={() => onReviewAction(m.id, 'DISMISSED')}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                      >
                        Dismiss Warning (Genuine Need)
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {priorDistributions.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-amber-900">
            <History className="h-4 w-4 text-amber-700" />
            <h4 className="text-xs font-bold uppercase tracking-wide">
              Recorded Beneficiary Assistance History ({priorDistributions.length})
            </h4>
          </div>
          <div className="divide-y divide-amber-200/70 rounded-xl border border-amber-200 bg-white">
            {priorDistributions.map((dist) => (
              <div
                key={dist.id}
                className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-800">
                    {dist.resource_type} — {formatQuantity(dist.quantity, dist.unit)}
                  </p>
                  <p className="text-slate-500">{dist.remarks}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">{formatDateTime(dist.delivered_at)}</span>
                  <StatusBadge status={dist.verification_status} size="xs" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
