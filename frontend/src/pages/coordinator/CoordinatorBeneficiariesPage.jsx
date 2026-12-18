import { CheckCircle2, Flag } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import DataTable from '../../components/tables/DataTable'
import StatusBadge from '../../components/common/StatusBadge'
import { formatDateTime, formatQuantity } from '../../utils/formatters'

export default function CoordinatorBeneficiariesPage() {
  const { user } = useAuth()
  const { beneficiaries, beneficiaryDistributions, updateDistributionStatus } = usePreviewData()
  const { pushToast } = useNotifications()

  function handleStatus(distributionId, status) {
    updateDistributionStatus({ distributionId, status, coordinator: user })
    pushToast({
      title: `Distribution Marked ${status}`,
      message: `Updated beneficiary_distributions#${distributionId} in Preview Mode.`,
      variant: status === 'FLAGGED' ? 'warning' : 'success',
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Beneficiaries &amp; Resource Distributions
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Monitor <code className="font-mono">beneficiaries</code> households and approve or flag <code className="font-mono">beneficiary_distributions</code> to prevent duplicate assistance.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900">Registered Beneficiary Households</h2>
        <DataTable
          data={beneficiaries}
          searchPlaceholder="Search beneficiary code, household, village..."
          columns={[
            { header: 'Code', accessor: 'beneficiary_code', render: (b) => <span className="font-mono font-bold text-slate-900">{b.beneficiary_code}</span> },
            { header: 'Household Name', accessor: 'household_name', render: (b) => <span className="font-semibold text-slate-900">{b.household_name}</span> },
            { header: 'Size', accessor: 'household_size', render: (b) => `${b.household_size} members` },
            { header: 'Village / Ward', accessor: 'village' },
            { header: 'Contact Number', accessor: 'contact_number', render: (b) => <span className="font-mono">{b.contact_number}</span> },
          ]}
        />
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900">Household Distribution Audit Ledger</h2>
        <DataTable
          data={beneficiaryDistributions.map((d) => {
            const ben = beneficiaries.find((b) => b.id === d.beneficiary_id)
            return {
              ...d,
              beneficiary_code: ben?.beneficiary_code || '—',
              household_name: ben?.household_name || '—',
            }
          })}
          searchPlaceholder="Search beneficiary, resource, remarks..."
          columns={[
            { header: 'Beneficiary', accessor: 'beneficiary_code', render: (d) => <div><p className="font-mono font-bold">{d.beneficiary_code}</p><p className="text-[11px] text-slate-500">{d.household_name}</p></div> },
            { header: 'Resource', accessor: 'resource_type' },
            { header: 'Quantity', key: 'qty', render: (d) => formatQuantity(d.quantity, d.unit) },
            { header: 'Delivered', accessor: 'delivered_at', render: (d) => formatDateTime(d.delivered_at) },
            { header: 'Status', accessor: 'verification_status', render: (d) => <StatusBadge status={d.verification_status} size="xs" /> },
            { header: 'Remarks', accessor: 'remarks' },
            {
              header: 'Actions',
              key: 'act',
              render: (d) => (
                <div className="flex gap-1.5">
                  {d.verification_status !== 'DELIVERED' && (
                    <button
                      type="button"
                      onClick={() => handleStatus(d.id, 'DELIVERED')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Confirm
                    </button>
                  )}
                  {d.verification_status !== 'FLAGGED' && (
                    <button
                      type="button"
                      onClick={() => handleStatus(d.id, 'FLAGGED')}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 cursor-pointer"
                    >
                      <Flag className="h-3 w-3" /> Flag
                    </button>
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  )
}
