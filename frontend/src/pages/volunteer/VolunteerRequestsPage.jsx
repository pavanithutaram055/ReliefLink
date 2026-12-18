import { useState } from 'react'
import { ExternalLink, FilePlus2, Flag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import DataTable from '../../components/tables/DataTable'
import StatusBadge from '../../components/common/StatusBadge'
import DiscrepancyReportModal from '../../components/forms/DiscrepancyReportModal'
import { formatDateTime } from '../../utils/formatters'

export default function VolunteerRequestsPage() {
  const { user } = useAuth()
  const { needReports, affectedAreas, reportVerifications } = usePreviewData()
  const [discrepancyOpen, setDiscrepancyOpen] = useState(false)

  const myReports = needReports
    .filter((r) => r.reporter_id === user?.id)
    .map((r) => {
      const area = affectedAreas.find((a) => a.id === r.affected_area_id)
      const ver = reportVerifications.find((v) => v.report_id === r.id)
      return {
        ...r,
        area_name: area?.area_name || '—',
        remarks: ver?.remarks || 'Awaiting Field Controller review',
      }
    })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Submitted Assistance Requests</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track verification status, NGO approval progress, and official rejection or review remarks transparently.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setDiscrepancyOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            <Flag className="h-3.5 w-3.5" />
            Report Discrepancy
          </button>
          <Link
            to="/volunteer/submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <FilePlus2 className="h-4 w-4" />
            New Report
          </Link>
        </div>
      </div>

      <DataTable
        data={myReports}
        searchPlaceholder="Search report code, area, address..."
        columns={[
          {
            header: 'Report Code',
            accessor: 'report_code',
            render: (r) => (
              <Link to={`/requests/${r.id}`} className="font-mono font-bold text-emerald-700 hover:underline">
                {r.report_code}
              </Link>
            ),
          },
          { header: 'Area & Address', accessor: 'area_name', render: (r) => <div><p className="font-semibold text-slate-900">{r.area_name}</p><p className="text-[11px] text-slate-500 max-w-xs truncate">{r.address}</p></div> },
          { header: 'Families', accessor: 'estimated_families' },
          { header: 'Status', accessor: 'report_status', render: (r) => <StatusBadge status={r.report_status} size="xs" /> },
          { header: 'Verification Remarks / Rejection Reason', accessor: 'remarks' },
          { header: 'Submitted', accessor: 'reported_at', render: (r) => formatDateTime(r.reported_at) },
          {
            header: 'Timeline',
            key: 'link',
            render: (r) => (
              <Link to={`/requests/${r.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline">
                Track <ExternalLink className="h-3 w-3" />
              </Link>
            ),
          },
        ]}
      />

      <DiscrepancyReportModal open={discrepancyOpen} onClose={() => setDiscrepancyOpen(false)} />
    </div>
  )
}
