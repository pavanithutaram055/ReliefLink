import { useState } from 'react'
import { CloudRain, Plus } from 'lucide-react'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import DataTable from '../../components/tables/DataTable'
import StatusBadge from '../../components/common/StatusBadge'
import Modal from '../../components/common/Modal'
import { DISASTER_TYPES } from '../../utils/constants'
import { formatCoords, formatDate, formatDateTime } from '../../utils/formatters'

export default function AdminDisastersPage() {
  const { user } = useAuth()
  const { disasterEvents, affectedAreas, weatherObservations, createDisasterEvent } = usePreviewData()
  const { pushToast } = useNotifications()

  const [openModal, setOpenModal] = useState(false)
  const [form, setForm] = useState(() => ({
    disaster_name: '',
    disaster_type: 'Flood',
    start_date: new Date().toISOString().slice(0, 10),
    status: 'ACTIVE',
  }))

  function handleCreate(e) {
    e.preventDefault()
    if (!form.disaster_name.trim()) return
    createDisasterEvent(form, user)
    pushToast({
      title: 'Disaster Event Created (Preview)',
      message: `${form.disaster_name} added to disaster_events.`,
      variant: 'success',
    })
    setForm({ disaster_name: '', disaster_type: 'Flood', start_date: new Date().toISOString().slice(0, 10), status: 'ACTIVE' })
    setOpenModal(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Disasters, Affected Areas &amp; IMD Alerts</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Oversight of <code className="font-mono">disaster_events</code>, <code className="font-mono">affected_areas</code>, and <code className="font-mono">weather_observations</code>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpenModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Register Disaster Event
        </button>
      </div>

      {/* Disaster Events */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {disasterEvents.map((d) => (
          <div key={d.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                {d.disaster_type}
              </span>
              <StatusBadge status={d.status} size="xs" />
            </div>
            <h3 className="text-base font-bold text-slate-900">{d.disaster_name}</h3>
            <p className="text-xs text-slate-500">
              Start: {formatDate(d.start_date)} {d.end_date ? `• End: ${formatDate(d.end_date)}` : '• Ongoing'}
            </p>
          </div>
        ))}
      </div>

      {/* Affected Areas */}
      <div className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900">Affected Areas ({affectedAreas.length})</h2>
        <DataTable
          data={affectedAreas}
          searchPlaceholder="Search area, district, state..."
          columns={[
            { header: 'Area Name', accessor: 'area_name', render: (a) => <span className="font-bold text-slate-900">{a.area_name}</span> },
            { header: 'District / State', accessor: 'district', render: (a) => `${a.district}, ${a.state}` },
            { header: 'Coordinates', key: 'coords', render: (a) => <span className="font-mono text-[11px]">{formatCoords(a.latitude, a.longitude)}</span> },
            { header: 'Severity', accessor: 'severity_level', render: (a) => <StatusBadge status={a.severity_level} size="xs" /> },
            { header: 'Verification', accessor: 'verification_status', render: (a) => <StatusBadge status={a.verification_status} size="xs" /> },
          ]}
        />
      </div>

      {/* Weather Observations */}
      <div className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <CloudRain className="h-4 w-4 text-sky-600" />
          IMD Weather Observations (Preview Sample)
        </h2>
        <DataTable
          data={weatherObservations}
          searchPlaceholder="Search district or warning type..."
          columns={[
            { header: 'District', accessor: 'district', render: (w) => <span className="font-bold text-slate-900">{w.district}</span> },
            { header: 'Source', accessor: 'source' },
            { header: 'Warning Type', accessor: 'warning_type' },
            { header: 'Level', accessor: 'warning_level', render: (w) => <StatusBadge status={w.warning_level} size="xs" /> },
            { header: 'Valid Until', accessor: 'valid_until', render: (w) => formatDateTime(w.valid_until) },
            { header: 'Coordinator Notes', accessor: 'review_notes' },
          ]}
        />
      </div>

      <Modal open={openModal} onClose={() => setOpenModal(false)} title="Register New Disaster Event">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Disaster Name *</label>
            <input
              type="text"
              required
              value={form.disaster_name}
              onChange={(e) => setForm((p) => ({ ...p, disaster_name: e.target.value }))}
              placeholder="e.g. Coastal Depression Floods 2026"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Type</label>
              <select
                value={form.disaster_type}
                onChange={(e) => setForm((p) => ({ ...p, disaster_type: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              >
                {DISASTER_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
              <input
                type="date"
                value={form.start_date}
                onChange={(e) => setForm((p) => ({ ...p, start_date: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpenModal(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer">Save Event</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
