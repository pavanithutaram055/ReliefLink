import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import DataTable from '../../components/tables/DataTable'
import StatusBadge from '../../components/common/StatusBadge'
import { formatDateTime, formatQuantity } from '../../utils/formatters'

export default function BeneficiaryHistoryPage() {
  const { user } = useAuth()
  const { needReports, beneficiaries, beneficiaryDistributions, reportVerifications } = usePreviewData()

  const myReports = needReports
    .filter((r) => r.reporter_id === user?.id)
    .map((r) => ({
      ...r,
      remarks: reportVerifications.find((v) => v.report_id === r.id)?.remarks || 'Pending review',
    }))

  const myBeneficiary =
    beneficiaries.find((b) => b.contact_number === user?.phone) || beneficiaries[1]
  const myDistributions = myBeneficiary
    ? beneficiaryDistributions.filter((d) => d.beneficiary_id === myBeneficiary.id)
    : []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Assistance History</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Transparent record of your submitted requests and verified relief distributions received by your household.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900">Submitted Requests</h2>
        <DataTable
          data={myReports}
          searchPlaceholder="Search report code or address..."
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
            { header: 'Address', accessor: 'address' },
            { header: 'Families', accessor: 'estimated_families' },
            { header: 'Status', accessor: 'report_status', render: (r) => <StatusBadge status={r.report_status} size="xs" /> },
            { header: 'Controller Remarks', accessor: 'remarks' },
            { header: 'Submitted', accessor: 'reported_at', render: (r) => formatDateTime(r.reported_at) },
            {
              header: 'Timeline',
              key: 'tl',
              render: (r) => (
                <Link to={`/requests/${r.id}`} className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline">
                  Track <ExternalLink className="h-3 w-3" />
                </Link>
              ),
            },
          ]}
        />
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900">Verified Household Distributions Received</h2>
        <DataTable
          data={myDistributions}
          searchPlaceholder="Search resource type or remarks..."
          columns={[
            { header: 'Resource Received', accessor: 'resource_type', render: (d) => <span className="font-bold text-slate-900">{d.resource_type}</span> },
            { header: 'Quantity', key: 'qty', render: (d) => formatQuantity(d.quantity, d.unit) },
            { header: 'Delivered At', accessor: 'delivered_at', render: (d) => formatDateTime(d.delivered_at) },
            { header: 'Status', accessor: 'verification_status', render: (d) => <StatusBadge status={d.verification_status} size="xs" /> },
            { header: 'Remarks', accessor: 'remarks' },
          ]}
        />
      </div>
    </div>
  )
}
