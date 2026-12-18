import { AlertTriangle, ExternalLink, FileWarning } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../../components/common/StatusBadge'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'
import { formatDateTime, formatQuantity } from '../../utils/formatters'

export default function AdminDuplicatesPage() {
  const { user } = useAuth()
  const {
    reportMatches,
    needReports,
    discrepancies,
    beneficiaries,
    beneficiaryDistributions,
    reviewDuplicateMatch,
  } = usePreviewData()
  const { pushToast } = useNotifications()

  function handleDecision(matchId, status) {
    reviewDuplicateMatch({ matchId, reviewer: user, reviewStatus: status })
    pushToast({
      title: `Duplicate Case Updated (${status})`,
      message: `Updated report_matches#${matchId} in Development Preview Mode.`,
      variant: status === 'CONFIRMED_DUPLICATE' ? 'warning' : 'success',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Duplicate Requests &amp; Discrepancy Investigations
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Investigate potential duplicate claims surfaced in <code className="font-mono">report_matches</code>,
            cross-check prior <code className="font-mono">beneficiary_distributions</code>, and review field discrepancies.
          </p>
        </div>
        <BackendPendingBadge label="Backend Match Scoring Pending" endpoint="GET /api/need-reports/matches" />
      </div>

      {/* Flagged Duplicate Matches */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-rose-600" />
          Flagged Report Similarity Matches ({reportMatches.length})
        </h2>

        {reportMatches.map((m) => {
          const rep = needReports.find((r) => r.id === m.report_id)
          const matched = needReports.find((r) => r.id === m.matched_report_id)
          return (
            <div
              key={m.id}
              className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-extrabold text-rose-800">
                    Similarity: {Number(m.similarity_score).toFixed(1)}%
                  </span>
                  <StatusBadge status={m.review_status} />
                </div>
                <span className="text-xs text-slate-400">Match ID: #{m.id}</span>
              </div>

              <p className="text-xs text-slate-700 rounded-xl bg-rose-50/70 border border-rose-200 p-3 leading-relaxed">
                <strong>Match Analysis:</strong> {m.match_reason}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {[
                  { label: 'Flagged Report', data: rep },
                  { label: 'Matched Prior Report', data: matched },
                ].map(({ label, data }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase text-slate-500">{label}</span>
                      {data && <StatusBadge status={data.report_status} size="xs" />}
                    </div>
                    {data ? (
                      <>
                        <p className="font-mono font-bold text-slate-900">{data.report_code}</p>
                        <p className="text-slate-700">{data.address}</p>
                        <p className="text-slate-600 line-clamp-2">{data.description}</p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] text-slate-400">
                            {formatDateTime(data.reported_at)}
                          </span>
                          <Link
                            to={`/requests/${data.id}`}
                            className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                          >
                            Open Details <ExternalLink className="h-3 w-3" />
                          </Link>
                        </div>
                      </>
                    ) : (
                      <p className="text-slate-400">Record unavailable</p>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleDecision(m.id, 'CONFIRMED_DUPLICATE')}
                  className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                >
                  Confirm Duplicate &amp; Reject Flagged Report
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision(m.id, 'UNDER_INVESTIGATION')}
                  className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                >
                  Keep Under Investigation
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision(m.id, 'DISMISSED')}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Dismiss (Separate Genuine Need)
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Reported Discrepancies & Flagged Distributions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <FileWarning className="h-4 w-4 text-amber-600" />
            Reported Discrepancies &amp; Complaints ({discrepancies.length})
          </h3>
          <div className="space-y-3">
            {discrepancies.map((d) => (
              <div key={d.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    {d.report_code} • {d.category}
                  </span>
                  <div className="flex gap-1.5">
                    <StatusBadge status={d.severity} size="xs" />
                    <StatusBadge status={d.investigation_status} size="xs" />
                  </div>
                </div>
                <p className="text-slate-600">{d.description}</p>
                <p className="text-[11px] text-slate-400">
                  Reported by {d.reported_by} • {formatDateTime(d.created_at)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900">
            Household Distribution Ledger (Duplicate Audit)
          </h3>
          <div className="space-y-2.5">
            {beneficiaryDistributions.map((dist) => {
              const ben = beneficiaries.find((b) => b.id === dist.beneficiary_id)
              return (
                <div key={dist.id} className="rounded-xl border border-slate-200 p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      {ben?.beneficiary_code} — {ben?.household_name}
                    </span>
                    <StatusBadge status={dist.verification_status} size="xs" />
                  </div>
                  <p className="text-slate-700">
                    {dist.resource_type} ({formatQuantity(dist.quantity, dist.unit)})
                  </p>
                  <p className="text-[11px] text-slate-500">{dist.remarks}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
