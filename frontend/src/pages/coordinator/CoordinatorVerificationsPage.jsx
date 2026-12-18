import { useState } from 'react'
import { Camera, CheckCircle2, ExternalLink, Flag, Gauge, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../../components/common/StatusBadge'
import Modal from '../../components/common/Modal'
import SeverityAssessmentForm from '../../components/forms/SeverityAssessmentForm'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'
import { formatCoords, formatDateTime } from '../../utils/formatters'

export default function CoordinatorVerificationsPage() {
  const { user } = useAuth()
  const {
    needReports,
    affectedAreas,
    users,
    reportEvidence,
    severityAssessments,
    submitReportVerification,
    submitSeverityAssessment,
  } = usePreviewData()
  const { pushToast, addNotification } = useNotifications()

  const [tab, setTab] = useState('reports')
  const [selectedReport, setSelectedReport] = useState(null)
  const [decision, setDecision] = useState('VERIFIED')
  const [remarks, setRemarks] = useState('')

  function openVerify(report, defaultDecision) {
    setSelectedReport(report)
    setDecision(defaultDecision)
    setRemarks('')
  }

  function handleVerifySubmit(e) {
    e.preventDefault()
    if (!selectedReport || !remarks.trim()) return

    const reporter = users.find((u) => u.id === selectedReport.reporter_id)
    const reporterRole = reporter?.role || 'VOLUNTEER'

    submitReportVerification({
      reportId: selectedReport.id,
      coordinator: user,
      decision,
      remarks,
    })
    addNotification({
      target_roles:
        decision === 'INFO_REQUESTED'
          ? [reporterRole]
          : [reporterRole, 'NGO', 'ADMIN'],
      type: decision === 'INFO_REQUESTED' ? 'INFO_REQUESTED' : 'VERIFICATION_RESULT',
      title:
        decision === 'INFO_REQUESTED'
          ? `Additional Info Requested on ${selectedReport.report_code}`
          : `Report ${selectedReport.report_code} Marked ${decision}`,
      message: remarks,
      sender_name: user.full_name,
      sender_role: user.role,
      related_request_id: selectedReport.id,
      related_report_code: selectedReport.report_code,
      link: `/requests/${selectedReport.id}`,
    })
    pushToast({
      title: `Field Decision Saved (${decision})`,
      message: `Notified ${reporter?.full_name || reporterRole} regarding ${selectedReport.report_code}.`,
      variant: decision === 'VERIFIED' ? 'success' : 'warning',
    })
    setSelectedReport(null)
  }

  function handleSeveritySubmit(payload) {
    const rec = submitSeverityAssessment(payload, user)
    pushToast({
      title: `Severity Assessed: ${rec.severity_level} (${rec.total_score}/100)`,
      message: 'Recorded in severity_assessments and updated affected_areas severity_level.',
      variant: 'success',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Ground Verification &amp; Severity Assessment
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Verify submitted <code className="font-mono">need_reports</code> + <code className="font-mono">report_evidence</code> and compute 6-factor <code className="font-mono">severity_assessments</code>.
          </p>
        </div>
        <BackendPendingBadge endpoint="POST /api/need-reports/{id}/verifications" />
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('reports')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === 'reports' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          Report Verification Queue ({needReports.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('severity')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === 'severity' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          <Gauge className="h-3.5 w-3.5" />
          6-Factor Severity Assessment ({severityAssessments.length})
        </button>
      </div>

      {tab === 'reports' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {needReports.map((rep) => {
            const area = affectedAreas.find((a) => a.id === rep.affected_area_id)
            const reporter = users.find((u) => u.id === rep.reporter_id)
            const evs = reportEvidence.filter((e) => e.report_id === rep.id)
            return (
              <div
                key={rep.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/requests/${rep.id}`}
                          className="font-mono text-sm font-bold text-emerald-700 hover:underline"
                        >
                          {rep.report_code}
                        </Link>
                        <StatusBadge status={rep.report_status} size="xs" />
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {area?.area_name} ({area?.district}) • {rep.estimated_families} families
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {formatDateTime(rep.reported_at)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">{rep.description}</p>

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-[11px] text-slate-600 space-y-1">
                    <p><strong>Address:</strong> {rep.address}</p>
                    <p><strong>Reporter:</strong> {reporter?.full_name} ({reporter?.role})</p>
                    <p><strong>GPS:</strong> {formatCoords(rep.latitude, rep.longitude)}</p>
                  </div>

                  {evs.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                        <Camera className="h-3.5 w-3.5 text-emerald-600" />
                        Attached Evidence ({evs.length})
                      </p>
                      {evs.map((ev) => (
                        <div key={ev.id} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px]">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-slate-700 truncate max-w-[240px]">{ev.image_path}</span>
                            <StatusBadge status={ev.verification_status} size="xs" />
                          </div>
                          <p className="font-mono text-[10px] text-slate-400 truncate mt-0.5">
                            SHA-256: {ev.sha256_hash}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <Link
                    to={`/requests/${rep.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-emerald-700"
                  >
                    Full Timeline <ExternalLink className="h-3 w-3" />
                  </Link>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => openVerify(rep, 'INFO_REQUESTED')}
                      className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 cursor-pointer"
                    >
                      Ask Info
                    </button>
                    <button
                      type="button"
                      onClick={() => openVerify(rep, 'FLAGGED_DUPLICATE')}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                    >
                      <Flag className="h-3 w-3" />
                      Flag Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => openVerify(rep, 'REJECTED')}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      <XCircle className="h-3 w-3" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => openVerify(rep, 'VERIFIED')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      Verify Genuine
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              Record New Area Severity Assessment (<code className="font-mono text-xs">severity_assessments</code>)
            </h2>
            <SeverityAssessmentForm
              affectedAreas={affectedAreas}
              onSubmit={handleSeveritySubmit}
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Recorded Severity Assessments</h3>
            <div className="divide-y divide-slate-100">
              {severityAssessments.map((s) => {
                const area = affectedAreas.find((a) => a.id === s.affected_area_id)
                return (
                  <div key={s.id} className="py-3 text-xs flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900">
                        {area?.area_name} ({area?.district}) — Score: {s.total_score}/100
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        Life: {s.life_threat_score} | Food/Water: {s.food_water_score} | Families: {s.families_score} | Med/Shelter: {s.medical_shelter_score} | Access: {s.accessibility_score} | Time: {s.time_sensitivity_score}
                      </p>
                      {s.coordinator_override && (
                        <p className="text-amber-800 mt-1 font-medium">
                          Override Justification: {s.override_reason}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">{formatDateTime(s.assessed_at)}</span>
                      <StatusBadge status={s.severity_level} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Verify Decision Modal */}
      <Modal
        open={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        title={`Field Verification Decision — ${selectedReport?.report_code || ''}`}
        subtitle="Recorded permanently in report_verifications with Field Controller attribution."
      >
        <form onSubmit={handleVerifySubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Decision</label>
            <select
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
            >
              <option value="VERIFIED">VERIFIED (Eligible for NGO Aid Allocation)</option>
              <option value="INFO_REQUESTED">INFO_REQUESTED (Request Clarification / Additional Details)</option>
              <option value="FLAGGED_DUPLICATE">FLAGGED_DUPLICATE (Escalate for Duplicate Investigation)</option>
              <option value="REJECTED">REJECTED (Unverified / False Report)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Ground Inspection Remarks <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Summarize physical visit findings, family headcount confirmation, or reason for rejection..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setSelectedReport(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer">Save Verification</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
