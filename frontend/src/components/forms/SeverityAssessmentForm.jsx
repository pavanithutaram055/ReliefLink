import { useState } from 'react'
import { Gauge, ShieldAlert } from 'lucide-react'
import {
  SEVERITY_CRITERIA,
  SEVERITY_LEVELS,
  computeSeverityLevel,
} from '../../utils/constants'
import StatusBadge from '../common/StatusBadge'

/**
 * 6-Factor Severity Assessment Form mapped 1:1 to `severity_assessments` columns.
 */
export default function SeverityAssessmentForm({ affectedAreas = [], onSubmit }) {
  const [affectedAreaId, setAffectedAreaId] = useState(affectedAreas[0]?.id || '')
  const [scores, setScores] = useState({
    life_threat_score: 16,
    food_water_score: 14,
    families_score: 10,
    medical_shelter_score: 10,
    accessibility_score: 10,
    time_sensitivity_score: 7,
  })
  const [override, setOverride] = useState(false)
  const [overrideSeverity, setOverrideSeverity] = useState('CRITICAL')
  const [overrideReason, setOverrideReason] = useState('')

  const totalScore = Object.values(scores).reduce((acc, v) => acc + Number(v), 0)
  const computedLevel = computeSeverityLevel(totalScore)
  const finalLevel = override ? overrideSeverity : computedLevel

  function handleSubmit(e) {
    e.preventDefault()
    if (!affectedAreaId) return
    if (override && !overrideReason.trim()) return
    onSubmit?.({
      affected_area_id: Number(affectedAreaId),
      ...scores,
      coordinator_override: override,
      override_severity: overrideSeverity,
      override_reason: overrideReason,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Target Affected Area
          </label>
          <select
            value={affectedAreaId}
            onChange={(e) => setAffectedAreaId(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
          >
            {affectedAreas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.area_name} ({a.district}) — Current: {a.severity_level}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Composite Severity Score
            </p>
            <p className="text-xl font-extrabold text-slate-900">
              {totalScore} <span className="text-xs font-medium text-slate-500">/ 100</span>
            </p>
          </div>
          <StatusBadge status={finalLevel} size="md" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SEVERITY_CRITERIA.map((c) => (
          <div key={c.key} className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">{c.label}</label>
              <span className="font-mono text-xs font-bold text-emerald-700">
                {scores[c.key]} / {c.max}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={c.max}
              value={scores[c.key]}
              onChange={(e) =>
                setScores((prev) => ({ ...prev, [c.key]: Number(e.target.value) }))
              }
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <p className="text-[11px] text-slate-500">{c.hint}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-3">
        <label className="flex items-center gap-2.5 text-xs font-semibold text-amber-950 cursor-pointer">
          <input
            type="checkbox"
            checked={override}
            onChange={(e) => setOverride(e.target.checked)}
            className="h-4 w-4 rounded accent-amber-600"
          />
          <ShieldAlert className="h-4 w-4 text-amber-700" />
          Apply Field Controller Severity Override (logged with mandatory justification)
        </label>

        {override && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Override Level
              </label>
              <select
                value={overrideSeverity}
                onChange={(e) => setOverrideSeverity(e.target.value)}
                className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                {Object.values(SEVERITY_LEVELS).map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Override Justification <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required={override}
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="Explain field conditions justifying override..."
                className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition cursor-pointer"
        >
          <Gauge className="h-4 w-4" />
          Record Severity Assessment
        </button>
      </div>
    </form>
  )
}
