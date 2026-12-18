import { usePreviewData } from '../../context/PreviewDataContext'
import DataTable from '../../components/tables/DataTable'
import StatusBadge from '../../components/common/StatusBadge'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'
import { formatDateTime } from '../../utils/formatters'

export default function AdminActivityLogPage() {
  const { auditLogs, verificationRecords, users } = usePreviewData()

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">System Activity &amp; Audit History</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Accountability trail of stakeholder actions, verification decisions, and dispatch changes.
          </p>
        </div>
        <BackendPendingBadge endpoint="GET /api/audit-events" />
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900">Operational Audit Stream</h2>
        <DataTable
          data={auditLogs}
          searchPlaceholder="Search actor, action, entity, details..."
          columns={[
            { header: 'Timestamp', accessor: 'created_at', render: (l) => formatDateTime(l.created_at) },
            { header: 'Actor', accessor: 'actor_name', render: (l) => <div><p className="font-bold text-slate-900">{l.actor_name}</p><p className="text-[11px] text-slate-400">{l.actor_role}</p></div> },
            { header: 'Action', accessor: 'action', render: (l) => <span className="font-mono text-[11px] font-semibold text-emerald-700">{l.action}</span> },
            { header: 'Entity', accessor: 'entity', render: (l) => <span className="font-mono text-[11px]">{l.entity}</span> },
            { header: 'Details', accessor: 'details' },
          ]}
        />
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900">
          Verification Records (<code className="font-mono text-xs">verification_records</code>)
        </h2>
        <DataTable
          data={verificationRecords.map((vr) => ({
            ...vr,
            target_name: users.find((u) => u.id === vr.user_id)?.full_name || `User #${vr.user_id}`,
            reviewer_name: users.find((u) => u.id === vr.verified_by)?.full_name || `Admin #${vr.verified_by}`,
          }))}
          searchPlaceholder="Search user, type, remarks..."
          columns={[
            { header: 'Verified At', accessor: 'verified_at', render: (r) => formatDateTime(r.verified_at) },
            { header: 'Subject User', accessor: 'target_name', render: (r) => <span className="font-bold text-slate-900">{r.target_name}</span> },
            { header: 'Type', accessor: 'verification_type' },
            { header: 'Status', accessor: 'status', render: (r) => <StatusBadge status={r.status} size="xs" /> },
            { header: 'Reviewed By', accessor: 'reviewer_name' },
            { header: 'Remarks', accessor: 'remarks' },
          ]}
        />
      </div>
    </div>
  )
}
