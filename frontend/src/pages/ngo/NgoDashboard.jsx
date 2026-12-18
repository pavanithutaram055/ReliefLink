import { Link } from 'react-router-dom'
import { ArrowRight, Building2, CheckCircle2, ClipboardList, Package, Truck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import StatCard from '../../components/dashboard/StatCard'
import StatusBadge from '../../components/common/StatusBadge'
import { ResourceFulfillmentChart } from '../../components/charts/AnalyticsCharts'
import ReliefMap from '../../components/maps/ReliefMap'
import { formatQuantity } from '../../utils/formatters'

export default function NgoDashboard() {
  const { user } = useAuth()
  const {
    partnerOrganizations,
    resourceOffers,
    ngoResourceRequests,
    ngoResourceRequestItems,
    aidNeeds,
    allocations,
    affectedAreas,
    needReports,
  } = usePreviewData()

  const myOrg =
    partnerOrganizations.find((o) => o.user_id === user?.id) || partnerOrganizations[0]

  const myOffers = resourceOffers.filter((r) => r.ngo_id === myOrg?.id)
  const myRequests = ngoResourceRequests.filter((r) => r.ngo_id === myOrg?.id)
  const pendingReqs = myRequests.filter((r) => r.response_status === 'PENDING')
  const myItemIds = ngoResourceRequestItems
    .filter((i) => myRequests.some((r) => r.id === i.request_id))
    .map((i) => i.id)
  const myAllocations = allocations.filter((a) => myItemIds.includes(a.request_item_id))

  const chartData = aidNeeds.map((n) => ({
    name: n.resource_name.slice(0, 16),
    required: Number(n.required_quantity),
    fulfilled: Number(n.fulfilled_quantity),
  }))

  const ngoMapMarkers = [
    ...(myOrg?.latitude
      ? [
          {
            id: `org-${myOrg.id}`,
            category: 'My NGO Hub',
            markerType: 'NGO',
            pinLetter: 'N',
            title: myOrg.organization_name,
            subtitle: myOrg.address,
            status: 'NGO',
            latitude: myOrg.latitude,
            longitude: myOrg.longitude,
          },
        ]
      : []),
    ...needReports
      .filter((r) => ['VERIFIED', 'APPROVED', 'ONGOING', 'COMPLETED'].includes(r.report_status))
      .map((r) => ({
        id: `rep-${r.id}`,
        category: 'Eligible Verified Request',
        title: r.report_code,
        subtitle: `${r.estimated_families} families • ${r.address}`,
        status: r.report_status,
        latitude: r.latitude,
        longitude: r.longitude,
        detailLink: `/requests/${r.id}`,
      })),
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-slate-900">
              {myOrg?.organization_name || 'Partner NGO Dashboard'}
            </h1>
            {myOrg && <StatusBadge status={myOrg.verification_status} size="md" />}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Reg. No: <span className="font-mono font-semibold">{myOrg?.registration_number || '—'}</span> •{' '}
            {myOrg?.address}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/ngo/requests"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <ClipboardList className="h-4 w-4" />
            Review Requests ({pendingReqs.length})
          </Link>
          <Link
            to="/ngo/resources"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Package className="h-4 w-4" />
            Manage Stock
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Pending NGO Requests"
          value={pendingReqs.length}
          subtitle={`${myRequests.length} total coordinator requests`}
          icon={ClipboardList}
          accent="amber"
        />
        <StatCard
          title="Active Stock Lots"
          value={myOffers.length}
          subtitle={`${myOffers.reduce((s, o) => s + (o.total_quantity - o.reserved_quantity), 0)} units unreserved`}
          icon={Package}
          accent="emerald"
        />
        <StatCard
          title="Confirmed Allocations"
          value={myAllocations.length}
          subtitle={`${myAllocations.filter((a) => a.allocation_status === 'DELIVERED').length} delivered`}
          icon={Truck}
          accent="sky"
        />
        <StatCard
          title="Verification Status"
          value={myOrg?.verification_status || 'PENDING'}
          subtitle="Partner Organisation Certification"
          icon={Building2}
          accent="violet"
        />
      </div>

      {/* Charts + Stock Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ResourceFulfillmentChart
            data={chartData}
            title="Regional Aid Needs vs Fulfilled Quantities"
            subtitle="Source: aid_needs (Preview Mode)"
          />
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Available Relief Stock</h3>
            <Link to="/ngo/resources" className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1">
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {myOffers.map((offer) => {
              const available = Number(offer.total_quantity) - Number(offer.reserved_quantity)
              const pct = Math.round((available / Number(offer.total_quantity)) * 100)
              return (
                <div key={offer.id} className="rounded-xl border border-slate-200 p-3 text-xs space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{offer.resource_name}</span>
                    <StatusBadge status={offer.availability_status} size="xs" />
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Available: <strong>{formatQuantity(available, offer.unit)}</strong></span>
                    <span>Reserved: {formatQuantity(offer.reserved_quantity, offer.unit)}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* NGO Map */}
      <ReliefMap
        markers={ngoMapMarkers}
        height="360px"
        title="Authorized Relief Requests & Warehouse Coverage"
        subtitle={`Showing ${affectedAreas.length} verified affected clusters & eligible requests (private beneficiary contacts masked)`}
      />

      {/* Incoming Requests Preview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Recent Coordinator Resource Requests
          </h3>
          <Link to="/ngo/requests" className="text-xs font-semibold text-emerald-700 hover:underline">
            Open Requests Queue →
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {myRequests.map((req) => {
            const need = aidNeeds.find((n) => n.id === req.aid_need_id)
            const area = affectedAreas.find((a) => a.id === need?.affected_area_id)
            return (
              <div key={req.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <p className="font-bold text-slate-900">
                    {need?.resource_name} ({formatQuantity(need?.required_quantity, need?.unit)})
                  </p>
                  <p className="text-slate-500">
                    Area: {area?.area_name}, {area?.district} • Coordinator Decision: {req.coordinator_decision}
                  </p>
                </div>
                <StatusBadge status={req.response_status} size="xs" />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
