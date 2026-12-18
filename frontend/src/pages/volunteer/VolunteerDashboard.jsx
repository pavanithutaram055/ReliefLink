import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  ClipboardList,
  FilePlus2,
  ShieldAlert,
  Truck,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import StatCard from '../../components/dashboard/StatCard'
import StatusBadge from '../../components/common/StatusBadge'
import ReliefMap from '../../components/maps/ReliefMap'
import { VOLUNTEER_AVAILABILITY } from '../../utils/constants'

export default function VolunteerDashboard() {
  const { user } = useAuth()
  const {
    volunteerProfiles,
    needReports,
    dispatchTasks,
    affectedAreas,
    updateVolunteerAvailability,
  } = usePreviewData()
  const { pushToast } = useNotifications()

  const myProfile =
    volunteerProfiles.find((v) => v.user_id === user?.id) || volunteerProfiles[0]
  const myReports = needReports.filter((r) => r.reporter_id === user?.id)
  const myTasks = dispatchTasks.filter((t) => t.volunteer_id === myProfile?.id)
  const offeredTasks = myTasks.filter((t) => t.task_status === 'OFFERED')

  function handleAvailability(next) {
    updateVolunteerAvailability(user.id, next, user.full_name)
    pushToast({
      title: `Availability Updated: ${next}`,
      message: 'Field Controllers will immediately see your updated availability.',
      variant: 'success',
    })
  }

  const mapMarkers = [
    ...myReports.map((r) => ({
      id: `rep-${r.id}`,
      category: 'My Submitted Request',
      title: r.report_code,
      subtitle: `${r.estimated_families} families • ${r.address}`,
      status: r.report_status,
      latitude: r.latitude,
      longitude: r.longitude,
      detailLink: `/requests/${r.id}`,
    })),
    ...affectedAreas.map((a) => ({
      id: `area-${a.id}`,
      category: 'Nearby Affected Zone',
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
      {/* Header + Availability Switch */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Volunteer Field Console</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {myProfile?.vehicle_type || 'Field Volunteer'} • Capacity: {myProfile?.max_capacity || 0} kg • Skills: {myProfile?.skills}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {Object.values(VOLUNTEER_AVAILABILITY).map((av) => (
              <button
                key={av}
                type="button"
                onClick={() => handleAvailability(av)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  myProfile?.availability === av
                    ? av === 'AVAILABLE'
                      ? 'bg-emerald-600 text-white'
                      : av === 'ON_TASK'
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-700 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {av}
              </button>
            ))}
          </div>
          <Link
            to="/volunteer/submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <FilePlus2 className="h-4 w-4" />
            Submit Need Report
          </Link>
        </div>
      </div>

      {/* Role Integrity Notice */}
      <div className="rounded-xl border border-slate-200 bg-slate-100/80 px-4 py-2.5 text-xs text-slate-700 flex items-center gap-2">
        <ShieldAlert className="h-4 w-4 text-slate-500 shrink-0" />
        <span>
          Volunteers submit ground need reports and upload delivery proofs. Official verification and approval decisions are strictly handled by Field Controllers and Partner NGOs.
        </span>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="My Submitted Reports"
          value={myReports.length}
          subtitle={`${myReports.filter((r) => r.report_status === 'ONGOING' || r.report_status === 'COMPLETED').length} active/completed`}
          icon={ClipboardList}
          accent="emerald"
        />
        <StatCard
          title="Pending Task Offers"
          value={offeredTasks.length}
          subtitle="Respond (Accept / Decline with reason)"
          icon={Truck}
          accent="amber"
        />
        <StatCard
          title="Assigned Dispatch Tasks"
          value={myTasks.length}
          subtitle="View pickup, route & upload proof"
          icon={CheckCircle2}
          accent="sky"
        />
        <StatCard
          title="Readiness Status"
          value={myProfile?.availability || 'UNAVAILABLE'}
          subtitle={`${myProfile?.vehicle_type || 'Standard'} (${myProfile?.max_capacity || 0} kg)`}
          icon={Truck}
          accent="violet"
        />
      </div>

      {/* Clarification Requested Banner */}
      {myReports.some((r) => r.report_status === 'INFO_REQUESTED') && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-amber-950">
            <p className="font-bold">
              Field Controller Requested Clarification on{' '}
              {myReports.find((r) => r.report_status === 'INFO_REQUESTED')?.report_code}
            </p>
            <p className="text-amber-900 mt-0.5">
              Reply and update your submitted report details so verification can move forward.
            </p>
          </div>
          <Link
            to={`/requests/${myReports.find((r) => r.report_status === 'INFO_REQUESTED')?.id}`}
            className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
          >
            Reply &amp; Update →
          </Link>
        </div>
      )}

      {/* Offered Tasks Quick Banner */}
      {offeredTasks.length > 0 && (
        <div className="rounded-2xl border border-violet-300 bg-violet-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-violet-950">
            <p className="font-bold">You have {offeredTasks.length} new dispatch assignment offer(s)!</p>
            <p className="text-violet-800 mt-0.5">
              {offeredTasks[0].cargo_summary} → {offeredTasks[0].destination}
            </p>
          </div>
          <Link
            to="/volunteer/tasks"
            className="rounded-xl bg-violet-700 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-800"
          >
            Review &amp; Respond →
          </Link>
        </div>
      )}

      {/* Recent Submitted Reports */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">My Recent Assistance Reports</h3>
          <Link to="/volunteer/requests" className="text-xs font-semibold text-emerald-700 hover:underline">
            View All →
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {myReports.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
              <div>
                <Link to={`/requests/${r.id}`} className="font-mono font-bold text-emerald-700 hover:underline">
                  {r.report_code}
                </Link>
                <p className="text-slate-600 mt-0.5">{r.address} ({r.estimated_families} families)</p>
              </div>
              <StatusBadge status={r.report_status} size="xs" />
            </div>
          ))}
        </div>
      </div>

      {/* Map */}
      <ReliefMap
        markers={mapMarkers}
        height="370px"
        title="Volunteer Submitted Reports & Nearby Relief Activity Map"
        subtitle="Shows your reports and permitted nearby affected zones"
      />
    </div>
  )
}
