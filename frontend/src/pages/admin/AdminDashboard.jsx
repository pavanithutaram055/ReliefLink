import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  ClipboardList,
  ShieldCheck,
  Truck,
  UserCheck,
} from 'lucide-react'
import { usePreviewData } from '../../context/PreviewDataContext'
import StatCard from '../../components/dashboard/StatCard'
import StatusBadge from '../../components/common/StatusBadge'
import {
  DistributionPieChart,
  RequestStatusBarChart,
} from '../../components/charts/AnalyticsCharts'
import ReliefMap from '../../components/maps/ReliefMap'
import { formatDateTime } from '../../utils/formatters'

export default function AdminDashboard() {
  const {
    users,
    partnerOrganizations,
    needReports,
    reportMatches,
    affectedAreas,
    dispatchTasks,
    beneficiaryDistributions,
    auditLogs,
  } = usePreviewData()

  const pendingRegistrations = users.filter((u) => u.account_status === 'PENDING')
  const verifiedNgos = partnerOrganizations.filter((o) => o.verification_status === 'VERIFIED')
  const verifiedVolunteers = users.filter(
    (u) => u.role === 'VOLUNTEER' && u.account_status === 'VERIFIED'
  )
  const pendingMatches = reportMatches.filter((m) => m.review_status !== 'DISMISSED')

  const statusCounts = ['PENDING', 'AWAITING_VERIFICATION', 'VERIFIED', 'APPROVED', 'ONGOING', 'COMPLETED', 'FLAGGED_DUPLICATE', 'REJECTED'].map(
    (st) => ({
      name: st.replace('_', ' '),
      count: needReports.filter((r) => r.report_status === st).length,
    })
  )

  const roleBreakdown = ['ADMIN', 'COORDINATOR', 'NGO', 'VOLUNTEER', 'USER'].map((role) => ({
    name: role,
    value: users.filter((u) => u.role === role).length,
  }))

  const mapMarkers = [
    ...needReports.map((r) => ({
      id: `rep-${r.id}`,
      category: 'Need Report',
      title: r.report_code,
      subtitle: `${r.estimated_families} families • ${r.address}`,
      status: r.report_status,
      latitude: r.latitude,
      longitude: r.longitude,
      description: r.description,
      detailLink: `/requests/${r.id}`,
    })),
    ...partnerOrganizations
      .filter((o) => o.latitude)
      .map((o) => ({
        id: `ngo-${o.id}`,
        category: 'Partner NGO',
        markerType: 'NGO',
        pinLetter: 'N',
        title: o.organization_name,
        subtitle: o.address,
        status: 'NGO',
        latitude: o.latitude,
        longitude: o.longitude,
        description: `Status: ${o.verification_status} (${o.registration_number})`,
      })),
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin Platform Oversight</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete visibility across stakeholder verifications, relief pipelines, duplicate alerts, and geographical operations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/verifications"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition"
          >
            <UserCheck className="h-4 w-4" />
            Review Pending ({pendingRegistrations.length})
          </Link>
          <Link
            to="/admin/duplicates"
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 transition"
          >
            <AlertTriangle className="h-4 w-4" />
            Duplicate Alerts ({pendingMatches.length})
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Relief Requests"
          value={needReports.length}
          subtitle={`${needReports.filter((r) => r.report_status === 'COMPLETED').length} completed • ${needReports.filter((r) => r.report_status === 'ONGOING').length} ongoing`}
          icon={ClipboardList}
          accent="emerald"
        />
        <StatCard
          title="Pending Verifications"
          value={pendingRegistrations.length}
          subtitle="NGOs, Field Controllers & Volunteers"
          icon={UserCheck}
          accent="amber"
        />
        <StatCard
          title="Verified Ecosystem"
          value={`${verifiedNgos.length} NGOs / ${verifiedVolunteers.length} Vol`}
          subtitle={`${users.filter((u) => u.role === 'COORDINATOR').length} Field Controllers registered`}
          icon={Building2}
          accent="sky"
        />
        <StatCard
          title="Duplicate & Flagged Cases"
          value={pendingMatches.length}
          subtitle={`${beneficiaryDistributions.length} distributions • ${dispatchTasks.length} dispatches`}
          icon={AlertTriangle}
          accent="rose"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <RequestStatusBarChart
            data={statusCounts}
            title="Assistance Requests Across Lifecycle Stages"
            subtitle="Source: need_reports (Development Preview)"
          />
        </div>
        <div className="lg:col-span-5">
          <DistributionPieChart
            data={roleBreakdown}
            title="Registered Accounts by Role"
            subtitle="Source: users.role"
          />
        </div>
      </div>

      {/* Platform Map */}
      <ReliefMap
        markers={mapMarkers}
        height="390px"
        title="Platform-Wide Geographical Distribution"
        subtitle={`Showing ${needReports.length} relief requests, ${partnerOrganizations.length} NGO hubs, and ${affectedAreas.length} affected clusters`}
      />

      {/* Bottom Split: Pending Verifications & Recent Audit Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Registrations Awaiting Admin Verification
            </h3>
            <Link
              to="/admin/verifications"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
            >
              Manage All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {pendingRegistrations.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">All stakeholder registrations have been reviewed.</p>
            ) : (
              pendingRegistrations.map((u) => (
                <div key={u.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <div>
                    <p className="font-bold text-slate-900">{u.full_name}</p>
                    <p className="text-slate-500">{u.email} • Role: {u.role}</p>
                  </div>
                  <StatusBadge status={u.account_status} size="xs" />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Truck className="h-4 w-4 text-sky-600" />
              Recent System Activity
            </h3>
            <Link
              to="/admin/activity"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
            >
              Full Audit Log <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="py-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-800">{log.actor_name}</span>
                  <span className="text-[11px] text-slate-400">{formatDateTime(log.created_at)}</span>
                </div>
                <p className="text-slate-600 mt-0.5">
                  <span className="font-mono text-[11px] text-emerald-700">{log.action}</span> — {log.details}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
