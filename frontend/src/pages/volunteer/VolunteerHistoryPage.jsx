import { useState } from 'react'
import { Flag } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import DataTable from '../../components/tables/DataTable'
import StatusBadge from '../../components/common/StatusBadge'
import DiscrepancyReportModal from '../../components/forms/DiscrepancyReportModal'
import { formatDateTime } from '../../utils/formatters'

export default function VolunteerHistoryPage() {
  const { user } = useAuth()
  const { volunteerProfiles, dispatchAssignments, dispatchTasks, deliveryProofs } = usePreviewData()
  const [discrepancyOpen, setDiscrepancyOpen] = useState(false)

  const myProfile =
    volunteerProfiles.find((v) => v.user_id === user?.id) || volunteerProfiles[0]

  const myHistory = dispatchAssignments
    .filter((a) => a.volunteer_id === myProfile?.id)
    .map((a) => {
      const task = dispatchTasks.find((t) => t.id === a.dispatch_task_id)
      const proof = deliveryProofs.find((p) => p.dispatch_task_id === a.dispatch_task_id)
      return {
        ...a,
        destination: task?.destination || '—',
        cargo: task?.cargo_summary || '—',
        proofStatus: proof?.verification_status || 'NONE',
      }
    })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Assistance &amp; Dispatch History</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete record of your accepted, declined, and verified relief deliveries.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDiscrepancyOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
        >
          <Flag className="h-3.5 w-3.5" />
          Report Discrepancy
        </button>
      </div>

      <DataTable
        data={myHistory}
        searchPlaceholder="Search destination, cargo, reason..."
        columns={[
          { header: 'Assignment', accessor: 'id', render: (h) => <span className="font-mono font-bold">ASN-{h.id} (Task #{h.dispatch_task_id})</span> },
          { header: 'Destination', accessor: 'destination' },
          { header: 'Cargo', accessor: 'cargo' },
          { header: 'Response', accessor: 'assignment_status', render: (h) => <StatusBadge status={h.assignment_status} size="xs" /> },
          { header: 'Delivery Proof', accessor: 'proofStatus', render: (h) => h.proofStatus === 'NONE' ? <span className="text-slate-400">—</span> : <StatusBadge status={h.proofStatus} size="xs" /> },
          { header: 'Decline Reason / Notes', accessor: 'decline_reason', render: (h) => h.decline_reason || '—' },
          { header: 'Date', accessor: 'assigned_at', render: (h) => formatDateTime(h.assigned_at) },
        ]}
      />

      <DiscrepancyReportModal open={discrepancyOpen} onClose={() => setDiscrepancyOpen(false)} />
    </div>
  )
}
