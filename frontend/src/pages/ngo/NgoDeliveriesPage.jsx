import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import DataTable from '../../components/tables/DataTable'
import StatusBadge from '../../components/common/StatusBadge'
import { formatDateTime, formatQuantity } from '../../utils/formatters'

export default function NgoDeliveriesPage() {
  const { user } = useAuth()
  const {
    partnerOrganizations,
    ngoResourceRequests,
    ngoResourceRequestItems,
    allocations,
    aidNeeds,
    affectedAreas,
    dispatchTasks,
    deliveryProofs,
  } = usePreviewData()

  const myOrg =
    partnerOrganizations.find((o) => o.user_id === user?.id) || partnerOrganizations[0]
  const myReqs = ngoResourceRequests.filter((r) => r.ngo_id === myOrg?.id)
  const myItems = ngoResourceRequestItems.filter((i) =>
    myReqs.some((r) => r.id === i.request_id)
  )
  const myAllocations = allocations
    .filter((a) => myItems.some((i) => i.id === a.request_item_id))
    .map((a) => {
      const need = aidNeeds.find((n) => n.id === a.aid_need_id)
      const area = affectedAreas.find((x) => x.id === need?.affected_area_id)
      return {
        ...a,
        resource_name: need?.resource_name || '—',
        unit: need?.unit || '',
        area_name: area?.area_name || '—',
        district: area?.district || '—',
      }
    })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Allocations &amp; Distribution History
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Track confirmed <code className="font-mono">allocations</code>, coordinator-dispatched pickups, and verified delivery proofs.
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900">Confirmed Resource Allocations</h2>
        <DataTable
          data={myAllocations}
          searchPlaceholder="Search resource or area..."
          columns={[
            { header: 'Allocation ID', accessor: 'id', render: (a) => <span className="font-mono font-bold">ALLOC-{a.id}</span> },
            { header: 'Resource', accessor: 'resource_name', render: (a) => <span className="font-bold text-slate-900">{a.resource_name}</span> },
            { header: 'Target Area', accessor: 'area_name', render: (a) => `${a.area_name} (${a.district})` },
            { header: 'Confirmed Qty', key: 'qty', render: (a) => formatQuantity(a.confirmed_quantity, a.unit) },
            { header: 'Status', accessor: 'allocation_status', render: (a) => <StatusBadge status={a.allocation_status} size="xs" /> },
          ]}
        />
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900">
          Warehouse Pickups &amp; Handover Proofs
        </h2>
        <DataTable
          data={dispatchTasks.map((t) => ({
            ...t,
            proof: deliveryProofs.find((p) => p.dispatch_task_id === t.id),
          }))}
          searchPlaceholder="Search pickup, destination, cargo..."
          columns={[
            { header: 'Task', accessor: 'id', render: (t) => <span className="font-mono font-bold">TASK-{t.id}</span> },
            { header: 'Pickup Warehouse', accessor: 'pickup_location' },
            { header: 'Destination', accessor: 'destination' },
            { header: 'Cargo', accessor: 'cargo_summary' },
            { header: 'Task Status', accessor: 'task_status', render: (t) => <StatusBadge status={t.task_status} size="xs" /> },
            {
              header: 'Delivery Proof',
              key: 'proof',
              render: (t) =>
                t.proof ? (
                  <div className="text-[11px]">
                    <StatusBadge status={t.proof.verification_status} size="xs" />
                    <p className="text-slate-500 mt-0.5">{formatDateTime(t.proof.delivered_at)}</p>
                  </div>
                ) : (
                  <span className="text-slate-400">Pending</span>
                ),
            },
          ]}
        />
      </div>
    </div>
  )
}
