import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  Camera,
  CheckCircle2,
  Compass,
  Flag,
  Lock,
  Package,
  Truck,
  Users,
} from 'lucide-react'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../../components/common/StatusBadge'
import EmptyState from '../../components/common/EmptyState'
import ActivityTimeline from '../../components/dashboard/ActivityTimeline'
import DuplicateAlertPanel from '../../components/dashboard/DuplicateAlertPanel'
import DiscrepancyReportModal from '../../components/forms/DiscrepancyReportModal'
import RequestConversationPanel from '../../components/communications/RequestConversationPanel'
import ReliefMap from '../../components/maps/ReliefMap'
import {
  formatCoords,
  formatDateTime,
  formatQuantity,
  maskPhone,
} from '../../utils/formatters'
import {
  canReviewDuplicates,
  canViewBeneficiaryContact,
} from '../../utils/permissions'
import { REPORT_STATUS_FLOW } from '../../utils/constants'

export default function RequestDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { pushToast } = useNotifications()
  const {
    needReports,
    users,
    affectedAreas,
    disasterEvents,
    reportEvidence,
    reportMatches,
    reportVerifications,
    reportMessages,
    aidNeeds,
    ngoResourceRequests,
    partnerOrganizations,
    deliveryPlans,
    dispatchTasks,
    deliveryProofs,
    beneficiaries,
    beneficiaryDistributions,
    reviewDuplicateMatch,
  } = usePreviewData()

  const [discrepancyOpen, setDiscrepancyOpen] = useState(false)

  const report = needReports.find((r) => String(r.id) === String(id))
  if (!report) {
    return (
      <EmptyState
        title="Assistance Request Not Found"
        description="The requested report ID does not exist in the active dataset."
        action={
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            Go Back
          </button>
        }
      />
    )
  }

  const reporter = users.find((u) => u.id === report.reporter_id)
  const area = affectedAreas.find((a) => a.id === report.affected_area_id)
  const disaster = disasterEvents.find((d) => d.id === report.disaster_event_id)
  const beneficiary = beneficiaries.find((b) => b.id === report.beneficiary_id)

  const evidences = reportEvidence.filter((e) => e.report_id === report.id)
  const matches = reportMatches.filter(
    (m) => m.report_id === report.id || m.matched_report_id === report.id
  )
  const verifications = reportVerifications.filter((v) => v.report_id === report.id)
  const conversationMsgs = reportMessages.filter((m) => m.report_id === report.id)
  const areaNeeds = aidNeeds.filter((n) => n.affected_area_id === report.affected_area_id)
  const relatedNgoReqs = ngoResourceRequests.filter((nr) =>
    areaNeeds.some((n) => n.id === nr.aid_need_id)
  )
  const areaPlans = deliveryPlans.filter((p) => p.affected_area_id === report.affected_area_id)
  const relatedTasks = dispatchTasks.filter((t) =>
    areaPlans.some((p) => p.id === t.delivery_plan_id)
  )
  const relatedProofs = deliveryProofs.filter((dp) =>
    relatedTasks.some((t) => t.id === dp.dispatch_task_id)
  )
  const priorDistributions = beneficiary
    ? beneficiaryDistributions.filter((bd) => bd.beneficiary_id === beneficiary.id)
    : []

  const showPii = canViewBeneficiaryContact(user?.role)

  // Build unified chronological activity timeline (lifecycle + two-way communications)
  const timelineEvents = [
    {
      id: 'submitted',
      kind: 'submitted',
      title: `Assistance Request ${report.report_code} Submitted`,
      status: 'PENDING',
      actor: reporter ? `${reporter.full_name} (${reporter.role})` : 'Reporter',
      timestamp: report.reported_at,
      details: `${report.estimated_families} estimated families at ${report.address}.`,
    },
    ...conversationMsgs
      .filter((m) => m.message_type !== 'SUBMISSION')
      .map((m) => ({
        id: `msg-${m.id}`,
        kind:
          m.message_type === 'CLARIFICATION_REQUEST'
            ? 'warning'
            : m.message_type === 'COMPLETED'
              ? 'completed'
              : 'verified',
        title: `${m.sender_role}: ${m.message_type.replace(/_/g, ' ')}`,
        status: m.message_type,
        actor: `${m.sender_name} (${m.sender_role})`,
        timestamp: m.created_at,
        details: m.message,
      })),
    ...matches.map((m) => ({
      id: `match-${m.id}`,
      kind: 'warning',
      title: `Duplicate Similarity Flagged (${Number(m.similarity_score).toFixed(1)}%)`,
      status: m.review_status,
      actor: 'Duplicate Review System (report_matches)',
      timestamp: report.reported_at,
      details: m.match_reason,
    })),
    ...verifications.map((v) => {
      const coord = users.find((u) => u.id === v.coordinator_id)
      return {
        id: `ver-${v.id}`,
        kind: v.decision === 'REJECTED' ? 'rejected' : v.decision === 'INFO_REQUESTED' ? 'warning' : 'verified',
        title: `Field Controller Verification — ${v.decision}`,
        status: v.decision,
        actor: coord ? `${coord.full_name} (Field Controller)` : 'Field Controller',
        timestamp: v.verified_at,
        details: v.remarks,
      }
    }),
    ...relatedNgoReqs.map((nr) => {
      const org = partnerOrganizations.find((o) => o.id === nr.ngo_id)
      return {
        id: `ngo-${nr.id}`,
        kind: nr.response_status === 'REJECTED' ? 'rejected' : 'verified',
        title: `Partner NGO Resource Request — ${org?.organization_name || 'Partner NGO'}`,
        status: nr.response_status,
        actor: org?.organization_name || 'Partner NGO',
        timestamp: nr.requested_at,
        details: `Coordinator Decision: ${nr.coordinator_decision}${
          nr.rejection_reason ? ` | Reason: ${nr.rejection_reason}` : ''
        }`,
      }
    }),
    ...relatedTasks.map((t) => ({
      id: `task-${t.id}`,
      kind: 'dispatch',
      title: `Dispatch Task #${t.id} — ${t.cargo_summary || 'Relief Delivery'}`,
      status: t.task_status,
      actor: 'Last-Mile Logistics Dispatch',
      timestamp: t.assigned_at,
      details: `Pickup: ${t.pickup_location} → Destination: ${t.destination}`,
    })),
    ...relatedProofs.map((p) => ({
      id: `proof-${p.id}`,
      kind: p.verification_status === 'VERIFIED' ? 'completed' : 'dispatch',
      title: `Delivery Proof #${p.id} (${p.verification_status})`,
      status: p.verification_status,
      actor: 'Field Delivery Verification',
      timestamp: p.delivered_at,
      details: `${p.quantity_delivered} units delivered. ${p.acknowledgement_details}`,
    })),
  ].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))

  const activeFlowIndex = REPORT_STATUS_FLOW.indexOf(report.report_status)

  function handleDuplicateAction(matchId, reviewStatus) {
    reviewDuplicateMatch({ matchId, reviewer: user, reviewStatus })
    pushToast({
      title: 'Duplicate Match Reviewed (Preview)',
      message: `Updated report_matches#${matchId} to ${reviewStatus}.`,
      variant: reviewStatus === 'CONFIRMED_DUPLICATE' ? 'warning' : 'success',
    })
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {report.report_code}
              </h1>
              <StatusBadge status={report.report_status} size="md" />
              {area?.severity_level && <StatusBadge status={area.severity_level} size="sm" />}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {disaster?.disaster_name} • {area?.area_name}, {area?.district}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDiscrepancyOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
        >
          <Flag className="h-3.5 w-3.5" />
          Report Discrepancy
        </button>
      </div>

      {/* Lifecycle Stepper */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Transparent Relief Lifecycle Progress
          </h3>
          <span className="text-[11px] text-slate-400">
            Configurable workflow pending backend state-machine rules
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
          {REPORT_STATUS_FLOW.map((stage, idx) => {
            const done = activeFlowIndex >= idx && activeFlowIndex !== -1
            return (
              <div
                key={stage}
                className={`rounded-xl border px-3 py-2.5 text-center transition ${
                  done
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold">
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                  <span>{idx + 1}. {stage.replace('_', ' ')}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Duplicate Warning & Prior Assistance Panel */}
      <DuplicateAlertPanel
        matches={matches}
        priorDistributions={priorDistributions}
        allReports={needReports}
        canReview={canReviewDuplicates(user?.role)}
        onReviewAction={handleDuplicateAction}
      />

      {/* Main 2-Column Operational Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols */}
        <div className="lg:col-span-7 space-y-6">
          {/* Request Description & Requirements */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Request Details &amp; Situation</h3>
            <p className="text-sm text-slate-700 leading-relaxed">{report.description}</p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-slate-500">Estimated Families</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">
                  {report.estimated_families}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-slate-500">Reported At</p>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {formatDateTime(report.reported_at)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-slate-500">Coordinates</p>
                <p className="font-mono font-semibold text-slate-900 mt-0.5">
                  {formatCoords(report.latitude, report.longitude)}
                </p>
              </div>
            </div>

            {report.requested_categories?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {report.requested_categories.map((c) => (
                  <span
                    key={c}
                    className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-800"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Evidence & Cryptographic Hashes */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Submitted Ground Evidence (<code className="font-mono text-xs">report_evidence</code>)
              </h3>
            </div>
            {evidences.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No photographic evidence attached.</p>
            ) : (
              <div className="space-y-3">
                {evidences.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-slate-800">
                        {ev.image_path}
                      </span>
                      <StatusBadge status={ev.verification_status} size="xs" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-600">
                      <p>
                        <strong>GPS:</strong> {formatCoords(ev.gps_latitude, ev.gps_longitude)}
                      </p>
                      <p>
                        <strong>Captured:</strong> {formatDateTime(ev.capture_date)}
                      </p>
                      <p className="sm:col-span-2 truncate">
                        <strong>SHA-256:</strong>{' '}
                        <code className="font-mono text-slate-700">{ev.sha256_hash}</code>
                      </p>
                      <p className="sm:col-span-2">
                        <strong>Perceptual Hash:</strong>{' '}
                        <code className="font-mono text-slate-700">{ev.perceptual_hash}</code>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Two-Way Request Communication Thread */}
          <RequestConversationPanel report={report} reporter={reporter} />

          {/* Transparent Activity Timeline */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Chronological Accountability Timeline
            </h3>
            <ActivityTimeline events={timelineEvents} />
          </div>
        </div>

        {/* Right 5 cols */}
        <div className="lg:col-span-5 space-y-6">
          {/* Permission-Scoped Beneficiary Information */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900">Beneficiary Record</h3>
              </div>
              {!showPii && (
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  <Lock className="h-3 w-3" /> Contact Redacted
                </span>
              )}
            </div>

            {beneficiary ? (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Beneficiary Code</span>
                  <span className="font-mono font-bold text-slate-900">
                    {beneficiary.beneficiary_code}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Household</span>
                  <span className="font-semibold text-slate-900">
                    {showPii ? beneficiary.household_name : 'Verified Household (Masked)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Household Size</span>
                  <span className="font-semibold text-slate-900">
                    {beneficiary.household_size} members
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Village / Ward</span>
                  <span className="font-semibold text-slate-900">{beneficiary.village}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Contact Number</span>
                  <span className="font-mono text-slate-800">
                    {showPii ? beneficiary.contact_number : maskPhone(beneficiary.contact_number)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Cluster-level request covering {report.estimated_families} affected families.
              </p>
            )}
          </div>

          {/* Aid Needs & NGO Fulfillment */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Area Aid Needs &amp; NGO Progress
              </h3>
            </div>
            {areaNeeds.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No formal aid_needs created yet.</p>
            ) : (
              <div className="space-y-2.5">
                {areaNeeds.map((n) => {
                  const pct = Math.min(
                    100,
                    Math.round((Number(n.fulfilled_quantity) / Number(n.required_quantity)) * 100)
                  )
                  return (
                    <div key={n.id} className="rounded-xl border border-slate-200 p-3 text-xs space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{n.resource_name}</span>
                        <StatusBadge status={n.status} size="xs" />
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>
                          Fulfilled: {formatQuantity(n.fulfilled_quantity, n.unit)} /{' '}
                          {formatQuantity(n.required_quantity, n.unit)}
                        </span>
                        <span className="font-bold text-emerald-700">{pct}%</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Assigned Stakeholders Summary */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900">Coordinating Stakeholders</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3 border border-slate-200">
                <Compass className="h-4 w-4 text-sky-600 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-800">Field Controller District</p>
                  <p className="text-slate-500">{area?.district || 'Unassigned'} District Desk</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3 border border-slate-200">
                <Building2 className="h-4 w-4 text-indigo-600 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-800">Partner NGOs Involved</p>
                  <p className="text-slate-500">
                    {relatedNgoReqs.length > 0
                      ? relatedNgoReqs
                          .map(
                            (r) =>
                              partnerOrganizations.find((o) => o.id === r.ngo_id)?.organization_name
                          )
                          .filter(Boolean)
                          .join(', ')
                      : 'Awaiting NGO resource matching'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3 border border-slate-200">
                <Truck className="h-4 w-4 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-800">Active Dispatch Tasks</p>
                  <p className="text-slate-500">
                    {relatedTasks.length} dispatch task(s) • {relatedProofs.length} delivery proof(s)
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Embedded Location Map */}
          <ReliefMap
            title="Report Location Pin"
            subtitle={report.address}
            height="240px"
            defaultCenter={[Number(report.latitude), Number(report.longitude)]}
            defaultZoom={12}
            enableToggle={false}
            enableSearch={false}
            markers={[
              {
                id: `rep-${report.id}`,
                category: 'Need Report',
                title: report.report_code,
                subtitle: report.address,
                status: report.report_status,
                latitude: report.latitude,
                longitude: report.longitude,
              },
            ]}
          />
        </div>
      </div>

      <DiscrepancyReportModal
        open={discrepancyOpen}
        onClose={() => setDiscrepancyOpen(false)}
        defaultReportCode={report.report_code}
      />
    </div>
  )
}
