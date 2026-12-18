import { useState } from 'react'
import { AlertCircle, CheckCircle2, Send } from 'lucide-react'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { validateNeedReportForm } from '../../utils/validators'
import { needReportService } from '../../services/requests/needReportService'
import { IS_DEV_MOCK_MODE } from '../../utils/constants'
import CoordinatePicker from '../maps/CoordinatePicker'
import FileUploadZone from '../common/FileUploadZone'
import BackendPendingBadge from '../common/BackendPendingBadge'

const RESOURCE_CATEGORIES = [
  'Drinking Water',
  'Dry Rations',
  'Medical Kits',
  'Tarpaulin Sheets',
  'Blankets',
  'Infant Nutrition',
  'Solar Lanterns',
  'Hygiene Kits',
]

export default function NeedReportForm({ onSuccess }) {
  const { user } = useAuth()
  const { disasterEvents, affectedAreas, beneficiaries, submitNeedReport, refreshData } = usePreviewData()
  const { pushToast, addNotification } = useNotifications()

  const [values, setValues] = useState({
    disaster_event_id: disasterEvents[0]?.id || '',
    affected_area_id: affectedAreas[0]?.id || '',
    description: '',
    estimated_families: '',
    address: '',
    latitude: affectedAreas[0]?.latitude || 16.3067,
    longitude: affectedAreas[0]?.longitude || 80.75,
    beneficiary_id: '',
    requested_categories: ['Drinking Water', 'Dry Rations'],
  })
  const [evidenceFile, setEvidenceFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [apiNotice, setApiNotice] = useState('')

  const filteredAreas = affectedAreas.filter(
    (a) => !values.disaster_event_id || Number(a.disaster_event_id) === Number(values.disaster_event_id)
  )

  function toggleCategory(cat) {
    setValues((prev) => {
      const exists = prev.requested_categories.includes(cat)
      return {
        ...prev,
        requested_categories: exists
          ? prev.requested_categories.filter((c) => c !== cat)
          : [...prev.requested_categories, cat],
      }
    })
  }

  function handleAreaChange(areaId) {
    const area = affectedAreas.find((a) => Number(a.id) === Number(areaId))
    setValues((prev) => ({
      ...prev,
      affected_area_id: areaId,
      latitude: area?.latitude ?? prev.latitude,
      longitude: area?.longitude ?? prev.longitude,
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiNotice('')
    const validation = validateNeedReportForm(values)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setSubmitting(true)
    try {
      if (IS_DEV_MOCK_MODE) {
        const created = submitNeedReport(
          { ...values, evidenceFileName: evidenceFile?.name || null },
          user
        )
        addNotification({
          target_roles: ['COORDINATOR', 'ADMIN'],
          type: 'NEW_REQUEST_SUBMITTED',
          title: `New Request Submitted — ${created.report_code}`,
          message: `${user.full_name} (${user.role}) reported ${created.estimated_families} affected families at ${created.address}.`,
          sender_name: user.full_name,
          sender_role: user.role,
          related_request_id: created.id,
          related_report_code: created.report_code,
          link: `/requests/${created.id}`,
        })
        addNotification({
          target_roles: [user.role],
          type: 'REQUEST_RECEIVED',
          title: `Request ${created.report_code} Received by Field Controller Desk`,
          message: `Your assistance request has been logged and queued for Field Controller verification. You will be notified of any clarification requests or approvals.`,
          sender_name: 'District Field Controller Desk',
          sender_role: 'COORDINATOR',
          related_request_id: created.id,
          related_report_code: created.report_code,
          link: `/requests/${created.id}`,
        })
        pushToast({
          title: `Report ${created.report_code} Submitted (Preview)`,
          message: 'Routed to Field Controller verification queue. Volunteers cannot self-approve reports.',
          variant: 'success',
        })
        setValues((prev) => ({
          ...prev,
          description: '',
          estimated_families: '',
          address: '',
        }))
        setEvidenceFile(null)
        onSuccess?.(created)
      } else {
        const { data: created } = await needReportService.createReport(values)
        if (evidenceFile && created?.id) {
          const fd = new FormData()
          fd.append('file', evidenceFile)
          if (values.latitude) fd.append('gps_latitude', String(values.latitude))
          if (values.longitude) fd.append('gps_longitude', String(values.longitude))
          await needReportService.uploadEvidence(created.id, fd)
        }
        await refreshData()
        pushToast({
          title: `Report ${created?.report_code || ''} Submitted`,
          message: 'Your assistance report has been saved and queued for Field Controller verification.',
          variant: 'success',
        })
        setValues((prev) => ({
          ...prev,
          description: '',
          estimated_families: '',
          address: '',
        }))
        setEvidenceFile(null)
        onSuccess?.(created)
      }
    } catch (err) {
      setApiNotice(
        err?.friendlyMessage ||
          'POST /api/need-reports is awaiting Spring Boot backend implementation.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>
            Maps directly to <code className="font-mono font-semibold">need_reports</code> &amp;{' '}
            <code className="font-mono font-semibold">report_evidence</code> tables. Submitted
            reports enter <strong>AWAITING_VERIFICATION</strong> for Field Controller review.
          </span>
        </div>
        <BackendPendingBadge endpoint="POST /api/need-reports" />
      </div>

      {apiNotice && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
          <span>{apiNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Active Disaster Event <span className="text-rose-500">*</span>
          </label>
          <select
            value={values.disaster_event_id}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, disaster_event_id: e.target.value }))
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="">Select disaster event...</option>
            {disasterEvents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.disaster_name} ({d.disaster_type} — {d.status})
              </option>
            ))}
          </select>
          {errors.disaster_event_id && (
            <p className="mt-1 text-xs text-rose-600">{errors.disaster_event_id}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Affected Area / Cluster <span className="text-rose-500">*</span>
          </label>
          <select
            value={values.affected_area_id}
            onChange={(e) => handleAreaChange(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="">Select affected area...</option>
            {filteredAreas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.area_name} — {a.district}, {a.state} ({a.severity_level})
              </option>
            ))}
          </select>
          {errors.affected_area_id && (
            <p className="mt-1 text-xs text-rose-600">{errors.affected_area_id}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Estimated Affected Families <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            min="1"
            value={values.estimated_families}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, estimated_families: e.target.value }))
            }
            placeholder="e.g. 25"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
          {errors.estimated_families && (
            <p className="mt-1 text-xs text-rose-600">{errors.estimated_families}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Link Registered Beneficiary Household (Optional)
          </label>
          <select
            value={values.beneficiary_id}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, beneficiary_id: e.target.value }))
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            <option value="">None / Multiple Households</option>
            {beneficiaries.map((b) => (
              <option key={b.id} value={b.id}>
                {b.beneficiary_code} — {b.household_name} ({b.village})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Specific Address / Landmark <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          value={values.address}
          onChange={(e) => setValues((prev) => ({ ...prev, address: e.target.value }))}
          placeholder="Ward number, street, school, shelter or nearest landmark"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
        {errors.address && <p className="mt-1 text-xs text-rose-600">{errors.address}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Urgent Assistance Categories Required
        </label>
        <div className="flex flex-wrap gap-2">
          {RESOURCE_CATEGORIES.map((cat) => {
            const active = values.requested_categories.includes(cat)
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategory(cat)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-emerald-400'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Ground Situation &amp; Resource Requirements <span className="text-rose-500">*</span>
        </label>
        <textarea
          rows={4}
          value={values.description}
          onChange={(e) => setValues((prev) => ({ ...prev, description: e.target.value }))}
          placeholder="Describe water levels, road accessibility, vulnerable residents (infants, elderly, medical needs), and exact quantities needed..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
        {errors.description && (
          <p className="mt-1 text-xs text-rose-600">{errors.description}</p>
        )}
      </div>

      {/* Interactive Coordinate Pinning */}
      <div className="space-y-3">
        <CoordinatePicker
          latitude={values.latitude}
          longitude={values.longitude}
          onPick={(lat, lng) =>
            setValues((prev) => ({ ...prev, latitude: lat, longitude: lng }))
          }
        />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Latitude</label>
            <input
              type="number"
              step="0.000001"
              value={values.latitude}
              onChange={(e) => setValues((prev) => ({ ...prev, latitude: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Longitude</label>
            <input
              type="number"
              step="0.000001"
              value={values.longitude}
              onChange={(e) => setValues((prev) => ({ ...prev, longitude: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
        </div>
        {errors.coordinates && (
          <p className="text-xs text-rose-600">{errors.coordinates}</p>
        )}
      </div>

      <FileUploadZone
        label="Field Photograph / Supporting Evidence (report_evidence)"
        hint="Attach a recent ground photograph. Future Spring Boot backend computes SHA-256 & perceptual hashes to detect reused images."
        accept="image/*,.pdf"
        selectedFile={evidenceFile}
        onFileSelect={setEvidenceFile}
      />

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer"
        >
          <Send className="h-4 w-4" />
          {submitting ? 'Submitting Report...' : 'Submit Assistance Report'}
        </button>
      </div>
    </form>
  )
}
