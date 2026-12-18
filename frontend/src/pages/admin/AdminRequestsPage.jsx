import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { usePreviewData } from '../../context/PreviewDataContext'
import DataTable from '../../components/tables/DataTable'
import StatusBadge from '../../components/common/StatusBadge'
import { formatDateTime } from '../../utils/formatters'
import { REPORT_STATUS } from '../../utils/constants'

export default function AdminRequestsPage() {
  const { needReports, affectedAreas, users, reportVerifications } = usePreviewData()
  const [statusFilter, setStatusFilter] = useState('ALL')

  const enriched = needReports
    .map((r) => {
      const area = affectedAreas.find((a) => a.id === r.affected_area_id)
      const reporter = users.find((u) => u.id === r.reporter_id)
      const ver = reportVerifications.find((v) => v.report_id === r.id)
      return {
        ...r,
        area_name: area?.area_name || '—',
        district: area?.district || '—',
        severity_level: area?.severity_level || 'MODERATE',
        reporter_name: reporter?.full_name || 'Unknown',
        reporter_role: reporter?.role || '—',
        verification_decision: ver?.decision || 'PENDING',
      }
    })
    .filter((r) => statusFilter === 'ALL' || r.report_status === statusFilter)

  const columns = [
    {
      header: 'Report Code',
      accessor: 'report_code',
      render: (r) => (
        <div>
          <Link to={`/requests/${r.id}`} className="font-mono font-bold text-emerald-700 hover:underline">
            {r.report_code}
          </Link>
          <p className="text-[11px] text-slate-500">{r.estimated_families} families</p>
        </div>
      ),
    },
    {
      header: 'Location & Area',
      accessor: 'area_name',
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.area_name}</p>
          <p className="text-[11px] text-slate-500 max-w-xs truncate">{r.address}</p>
        </div>
      ),
    },
    {
      header: 'Reporter',
      accessor: 'reporter_name',
      render: (r) => (
        <div>
          <p className="font-medium text-slate-800">{r.reporter_name}</p>
          <p className="text-[11px] text-slate-400">{r.reporter_role}</p>
        </div>
      ),
    },
    {
      header: 'Severity',
      accessor: 'severity_level',
      render: (r) => <StatusBadge status={r.severity_level} size="xs" />,
    },
    {
      header: 'Field Verification',
      accessor: 'verification_decision',
      render: (r) => <StatusBadge status={r.verification_decision} size="xs" />,
    },
    {
      header: 'Lifecycle Status',
      accessor: 'report_status',
      render: (r) => <StatusBadge status={r.report_status} size="xs" />,
    },
    {
      header: 'Reported At',
      accessor: 'reported_at',
      render: (r) => formatDateTime(r.reported_at),
    },
    {
      header: 'Timeline',
      key: 'inspect',
      render: (r) => (
        <Link
          to={`/requests/${r.id}`}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
        >
          Inspect <ExternalLink className="h-3 w-3" />
        </Link>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">All Platform Relief Requests</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          End-to-end oversight of <code className="font-mono">need_reports</code>, verification decisions, and delivery progress.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={enriched}
        searchPlaceholder="Search report code, area, reporter, address..."
        filterControls={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="ALL">All Statuses ({needReports.length})</option>
            {Object.values(REPORT_STATUS).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        }
      />
    </div>
  )
}
