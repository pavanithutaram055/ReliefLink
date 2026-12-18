import { useState } from 'react'
import { Flag } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import DuplicateAlertPanel from '../../components/dashboard/DuplicateAlertPanel'
import DiscrepancyReportModal from '../../components/forms/DiscrepancyReportModal'
import StatusBadge from '../../components/common/StatusBadge'
import { formatDateTime } from '../../utils/formatters'

export default function CoordinatorDiscrepanciesPage() {
  const { user } = useAuth()
  const {
    reportMatches,
    needReports,
    beneficiaryDistributions,
    discrepancies,
    reviewDuplicateMatch,
  } = usePreviewData()
  const { pushToast } = useNotifications()
  const [modalOpen, setModalOpen] = useState(false)

  function handleReview(matchId, status) {
    reviewDuplicateMatch({ matchId, reviewer: user, reviewStatus: status })
    pushToast({
      title: `Duplicate Case Updated (${status})`,
      message: `Field Controller decision recorded on report_matches#${matchId}.`,
      variant: status === 'CONFIRMED_DUPLICATE' ? 'warning' : 'success',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Duplicate Check &amp; Field Discrepancies
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Investigate potential duplicate reports (<code className="font-mono">report_matches</code>) and log ground discrepancies for Admin audit.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
        >
          <Flag className="h-4 w-4" />
          Report Field Discrepancy
        </button>
      </div>

      <DuplicateAlertPanel
        matches={reportMatches}
        priorDistributions={beneficiaryDistributions}
        allReports={needReports}
        canReview
        onReviewAction={handleReview}
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900">Active Field Discrepancy Log</h3>
        <div className="space-y-2.5">
          {discrepancies.map((d) => (
            <div key={d.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">{d.report_code} • {d.category}</span>
                <div className="flex gap-1.5">
                  <StatusBadge status={d.severity} size="xs" />
                  <StatusBadge status={d.investigation_status} size="xs" />
                </div>
              </div>
              <p className="text-slate-600">{d.description}</p>
              <p className="text-[11px] text-slate-400">
                {d.reported_by} • {formatDateTime(d.created_at)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <DiscrepancyReportModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
