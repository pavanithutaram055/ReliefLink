import { useState } from 'react'
import Modal from '../common/Modal'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'

export default function DiscrepancyReportModal({ open, onClose, defaultReportCode = '' }) {
  const { user } = useAuth()
  const { needReports, reportDiscrepancy } = usePreviewData()
  const { pushToast, addNotification } = useNotifications()

  const [reportCode, setReportCode] = useState(
    defaultReportCode || needReports[0]?.report_code || ''
  )
  const [category, setCategory] = useState('DUPLICATE_CLAIM')
  const [severity, setSeverity] = useState('HIGH')
  const [description, setDescription] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!description.trim()) return
    reportDiscrepancy({
      reportCode: reportCode || 'GENERAL',
      category,
      severity,
      description,
      reporter: user,
    })
    addNotification({
      target_roles: ['ADMIN', 'COORDINATOR'],
      type: 'DISCREPANCY',
      title: `Discrepancy Flagged on ${reportCode || 'Operations'}`,
      message: `${category}: ${description.slice(0, 110)}`,
      sender_name: user.full_name,
      sender_role: user.role,
      related_report_code: reportCode || 'GENERAL',
      link: '/admin/duplicates',
    })
    pushToast({
      title: 'Discrepancy Logged (Preview)',
      message: 'Escalated to Admin & Field Controller review queue.',
      variant: 'warning',
    })
    setDescription('')
    onClose?.()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Report Assistance Discrepancy / Duplicate Suspicion"
      subtitle="Flag suspected duplicate claims, delivery quantity mismatches, or verification concerns."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Related Report Code
            </label>
            <select
              value={reportCode}
              onChange={(e) => setReportCode(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="GENERAL">General / Distribution Level</option>
              {needReports.map((r) => (
                <option key={r.id} value={r.report_code}>
                  {r.report_code} — {r.address.slice(0, 35)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Discrepancy Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            >
              <option value="DUPLICATE_CLAIM">Duplicate Assistance Claim</option>
              <option value="QUANTITY_MISMATCH">Delivered Quantity Mismatch</option>
              <option value="BENEFICIARY_MISMATCH">Beneficiary Eligibility Concern</option>
              <option value="LOCATION_MISMATCH">GPS / Evidence Discrepancy</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Severity</label>
          <div className="flex gap-2">
            {['LOW', 'MEDIUM', 'HIGH'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSeverity(lvl)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  severity === lvl
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Detailed Observation <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what was observed on the ground, prior deliveries confirmed, or evidence concerns..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
          >
            Submit Discrepancy Report
          </button>
        </div>
      </form>
    </Modal>
  )
}
