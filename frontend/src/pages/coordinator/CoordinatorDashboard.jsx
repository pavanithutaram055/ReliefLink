import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  Building2,
  ClipboardCheck,
  CloudRain,
  Truck,
  Users,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import StatCard from '../../components/dashboard/StatCard'
import StatusBadge from '../../components/common/StatusBadge'
import { ResourceFulfillmentChart } from '../../components/charts/AnalyticsCharts'
import ReliefMap from '../../components/maps/ReliefMap'

export default function CoordinatorDashboard() {
  const { user } = useAuth()
  const {
    coordinatorProfiles,
    needReports,
    affectedAreas,
    volunteerProfiles,
    partnerOrganizations,
    dispatchTasks,
    deliveryProofs,
    weatherObservations,
    aidNeeds,
  } = usePreviewData()

  const myProfile = coordinatorProfiles.find((c) => c.user_id === user?.id)
  const district = myProfile?.assigned_district || 'Krishna'

  const pendingVerifications = needReports.filter((r) =>
    ['PENDING', 'AWAITING_VERIFICATION'].includes(r.report_status)
  )
  const declinedTasks = dispatchTasks.filter(
    (t) => t.task_status === 'DECLINED' || !t.volunteer_id
  )
  const pendingProofs = deliveryProofs.filter((p) => p.verification_status === 'PENDING')
  const availableVols = volunteerProfiles.filter((v) => v.availability === 'AVAILABLE')
  const certifiedNgos = partnerOrganizations.filter((o) => o.verification_status === 'VERIFIED')

  const chartData = aidNeeds.map((n) => ({
    name: n.resource_name.slice(0, 15),
    required: Number(n.required_quantity),
    fulfilled: Number(n.fulfilled_quantity),
  }))

  const markers = [
    ...needReports.map((r) => ({
      id: `rep-${r.id}`,
      category: 'Field Report',
      title: r.report_code,
      subtitle: `${r.estimated_families} families • ${r.address}`,
      status: r.report_status,
      latitude: r.latitude,
      longitude: r.longitude,
      detailLink: `/requests/${r.id}`,
    })),
    ...affectedAreas.map((a) => ({
      id: `area-${a.id}`,
      category: 'Affected Area',
      markerType: 'AREA',
      pinLetter: 'A',
      title: a.area_name,
      subtitle: `${a.district}, ${a.state}`,
      status: a.severity_level,
      latitude: a.latitude,
      longitude: a.longitude,
    })),
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900">
              Field Controller Operations Hub
            </h1>
            <span className="rounded-lg bg-sky-100 border border-sky-300 px-2.5 py-0.5 text-xs font-bold text-sky-900">
              Assigned District: {district}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Verify ground reports, monitor IMD warnings, score severity, allocate NGO resources, and dispatch available volunteers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/coordinator/weather"
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
          >
            <CloudRain className="h-4 w-4" />
            IMD Weather Hub
          </Link>
          <Link
            to="/coordinator/verifications"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <ClipboardCheck className="h-4 w-4" />
            Verify Reports ({pendingVerifications.length})
          </Link>
        </div>
      </div>

      {/* Urgent Reassignment / IMD Alert Strip */}
      {(declinedTasks.length > 0 || weatherObservations.some((w) => w.warning_level === 'RED')) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {declinedTasks.length > 0 && (
            <Link
              to="/coordinator/dispatch"
              className="flex items-center justify-between gap-3 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-900 hover:bg-rose-100 transition"
            >
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-4.5 w-4.5 text-rose-600 shrink-0" />
                <span>
                  <strong>{declinedTasks.length} Dispatch Task(s) Declined / Unassigned</strong> — Click to reassign to an available volunteer.
                </span>
              </div>
              <span className="font-bold underline shrink-0">Reassign →</span>
            </Link>
          )}
          <Link
            to="/coordinator/weather"
            className="flex items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 hover:bg-amber-100 transition"
          >
            <div className="flex items-center gap-2.5">
              <CloudRain className="h-4.5 w-4.5 text-amber-700 shrink-0" />
              <span>
                <strong>IMD RED Warning Active ({district} Preview)</strong> — Extremely heavy rainfall &amp; storm surge advisory.
              </span>
            </div>
            <span className="font-bold underline shrink-0">IMD Console →</span>
          </Link>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Awaiting Verification"
          value={pendingVerifications.length}
          subtitle={`${needReports.length} total reports monitored`}
          icon={ClipboardCheck}
          accent="amber"
        />
        <StatCard
          title="Available Volunteers"
          value={`${availableVols.length} / ${volunteerProfiles.length}`}
          subtitle={`${declinedTasks.length} task(s) need reassignment`}
          icon={Users}
          accent="emerald"
        />
        <StatCard
          title="Certified Partner NGOs"
          value={certifiedNgos.length}
          subtitle={`${aidNeeds.filter((n) => n.status !== 'FULFILLED').length} open aid needs`}
          icon={Building2}
          accent="sky"
        />
        <StatCard
          title="Delivery Proofs Pending"
          value={pendingProofs.length}
          subtitle={`${dispatchTasks.length} total dispatch tasks`}
          icon={Truck}
          accent="violet"
        />
      </div>

      {/* Chart + Active IMD Observations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ResourceFulfillmentChart
            data={chartData}
            title="District Aid Needs Fulfillment Progress"
            subtitle="Source: aid_needs vs confirmed allocations"
          />
        </div>
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Active IMD Warnings (Preview)</h3>
            <Link to="/coordinator/weather" className="text-xs font-semibold text-emerald-700 hover:underline">
              Full IMD View →
            </Link>
          </div>
          <div className="space-y-2.5">
            {weatherObservations.map((w) => (
              <div key={w.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">{w.district}</span>
                  <StatusBadge status={w.warning_level} size="xs" />
                </div>
                <p className="font-medium text-slate-800">{w.warning_type}</p>
                <p className="text-[11px] text-slate-500">{w.review_notes}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Assigned District Map */}
      <ReliefMap
        markers={markers}
        height="400px"
        title={`${district} District Field Coordination Map`}
        subtitle="Reports, affected clusters, and verification statuses"
      />
    </div>
  )
}
