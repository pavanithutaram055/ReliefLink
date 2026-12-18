import { useState } from 'react'
import {
  AlertTriangle,
  CloudLightning,
  CloudRain,
  Compass,
  Droplets,
  Eye,
  Gauge,
  Save,
  Thermometer,
  Wind,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../../components/common/StatusBadge'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'
import { RainfallMonitorChart } from '../../components/charts/AnalyticsCharts'
import ReliefMap from '../../components/maps/ReliefMap'
import { formatCoords, formatDateTime } from '../../utils/formatters'

/**
 * Dedicated Weather / IMD Monitoring Section for Field Controller Dashboard.
 * Includes: Current Weather, IMD Alerts & Warnings (weather_observations), District-wise Weather,
 * Rainfall Monitoring, 3-Hour Nowcast Alerts, 5-Day Forecasts, Cyclone Monitoring, and Affected-Area Map.
 * Clearly distinguishes Development Preview sample data from live IMD API responses.
 */
export default function CoordinatorWeatherPage() {
  const { user } = useAuth()
  const {
    weatherObservations,
    affectedAreas,
    imdPreviewBundle,
    updateWeatherReviewNote,
  } = usePreviewData()
  const { pushToast } = useNotifications()

  const [editingNoteId, setEditingNoteId] = useState(null)
  const [noteDraft, setNoteDraft] = useState('')

  const current = imdPreviewBundle?.currentWeather
  const cyclone = imdPreviewBundle?.cycloneMonitoring

  function handleSaveNote(obsId) {
    if (!noteDraft.trim()) return
    updateWeatherReviewNote(obsId, noteDraft, user)
    pushToast({
      title: 'IMD Review Note Saved (Preview)',
      message: `Updated weather_observations#${obsId} review_notes.`,
      variant: 'success',
    })
    setEditingNoteId(null)
    setNoteDraft('')
  }

  const weatherMapMarkers = [
    ...affectedAreas.map((a) => {
      const obs = weatherObservations.find((w) => w.affected_area_id === a.id)
      return {
        id: `area-${a.id}`,
        category: 'Affected Area (IMD Overlay)',
        title: a.area_name,
        subtitle: `${a.district} • ${obs ? `IMD ${obs.warning_level}: ${obs.warning_type}` : 'Monitoring'}`,
        status: obs?.warning_level || a.severity_level,
        latitude: a.latitude,
        longitude: a.longitude,
        description: obs?.review_notes || `Severity Level: ${a.severity_level}`,
      }
    }),
    ...(cyclone
      ? [
          {
            id: 'cyclone-eye',
            category: 'Cyclone Center (Preview)',
            pinLetter: 'C',
            title: cyclone.system_name,
            subtitle: `${cyclone.category} • ${cyclone.movement}`,
            status: 'RED',
            latitude: cyclone.center_lat,
            longitude: cyclone.center_lng,
            description: `Max winds: ${cyclone.max_sustained_wind_kmh} km/h • Central pressure: ${cyclone.central_pressure_hpa} hPa • Expected landfall: ${cyclone.expected_landfall}`,
          },
        ]
      : []),
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            IMD Weather Intelligence &amp; Cyclone Monitoring
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            District meteorological alerts mapped to <code className="font-mono">weather_observations</code> (source: IMD) and affected-area operational planning.
          </p>
        </div>
        <BackendPendingBadge label="Live IMD API Proxy Pending" endpoint="GET /api/weather/observations" />
      </div>

      {/* Mandatory Data Source Honesty Banner */}
      <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Development Preview Meteorological Data — Not Live IMD Telemetry</p>
          <p className="mt-0.5 text-amber-900/90 leading-relaxed">
            {imdPreviewBundle?.disclaimer ||
              'Live IMD weather ingestion is not yet connected. Enable backend IMD API scheduler to populate live observations.'}
          </p>
        </div>
      </div>

      {/* Current Weather & Cyclone Monitoring Top Row */}
      {current && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Current Weather Card */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 text-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-sky-500/20 border border-sky-400/30 px-2.5 py-0.5 text-[11px] font-bold text-sky-200">
                  <CloudRain className="h-3.5 w-3.5" />
                  CURRENT WEATHER (PREVIEW)
                </span>
                <h2 className="mt-2 text-xl font-extrabold">{current.district}</h2>
                <p className="text-xs text-slate-300">{current.condition} • Observed {formatDateTime(current.observed_at)}</p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-extrabold tracking-tight">{current.temperature_c}°C</p>
                <p className="text-xs text-sky-300">Feels like {current.feels_like_c}°C</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {[
                { icon: Droplets, label: '24h Rainfall', val: `${current.rainfall_24h_mm} mm` },
                { icon: Wind, label: 'Wind / Gusts', val: `${current.wind_speed_kmh} / ${current.wind_gust_kmh} km/h ${current.wind_direction}` },
                { icon: Gauge, label: 'Pressure', val: `${current.pressure_hpa} hPa` },
                { icon: Eye, label: 'Visibility / Hum.', val: `${current.visibility_km} km • ${current.humidity_pct}%` },
              ].map((m) => {
                const Icon = m.icon
                return (
                  <div key={m.label} className="rounded-xl bg-white/10 border border-white/10 p-3 space-y-1">
                    <div className="flex items-center gap-1.5 text-sky-300">
                      <Icon className="h-3.5 w-3.5" />
                      <span className="text-[11px]">{m.label}</span>
                    </div>
                    <p className="font-bold text-white">{m.val}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Cyclone Monitoring Card */}
          {cyclone && (
            <div className="lg:col-span-5 rounded-2xl border border-rose-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Compass className="h-5 w-5 text-rose-600" />
                  <h3 className="text-sm font-bold text-slate-900">Cyclone Monitoring</h3>
                </div>
                <StatusBadge status="RED" label={cyclone.category} size="xs" />
              </div>

              <div className="rounded-xl bg-rose-50/70 border border-rose-200 p-3 text-xs space-y-1">
                <p className="font-extrabold text-rose-950">{cyclone.system_name}</p>
                <p className="text-rose-800">{cyclone.basin} • Moving {cyclone.movement}</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                  <p className="text-[11px] text-slate-500">Eye Coordinates</p>
                  <p className="font-mono font-bold text-slate-900">
                    {formatCoords(cyclone.center_lat, cyclone.center_lng)}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                  <p className="text-[11px] text-slate-500">Coast Distance</p>
                  <p className="font-bold text-slate-900">{cyclone.distance_from_coast_km} km offshore</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                  <p className="text-[11px] text-slate-500">Sustained Winds</p>
                  <p className="font-bold text-rose-700">{cyclone.max_sustained_wind_kmh} km/h</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                  <p className="text-[11px] text-slate-500">Central Pressure</p>
                  <p className="font-bold text-slate-900">{cyclone.central_pressure_hpa} hPa</p>
                </div>
              </div>

              <p className="text-xs text-slate-700">
                <strong>Expected Landfall:</strong> {cyclone.expected_landfall}
              </p>
              <p className="text-[11px] text-rose-700 font-medium">{cyclone.coastal_advisory}</p>
            </div>
          )}
        </div>
      )}

      {/* Nowcast Alerts (3-Hour Short Range) */}
      {imdPreviewBundle?.nowcastAlerts && (
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <CloudLightning className="h-4 w-4 text-amber-600" />
            IMD Short-Range Nowcast Alerts (3-Hour Window — Preview)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {imdPreviewBundle.nowcastAlerts.map((nc) => (
              <div key={nc.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-slate-500">{nc.id}</span>
                  <StatusBadge status={nc.severity} size="xs" />
                </div>
                <p className="font-bold text-slate-900">{nc.district}</p>
                <p className="text-[11px] font-semibold text-sky-700">{nc.window}</p>
                <p className="text-slate-600 leading-relaxed">{nc.summary}</p>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 text-[11px] text-slate-700">
                  <strong>Field Action:</strong> {nc.action}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rainfall Monitoring Chart + 5-Day Forecast */}
      {imdPreviewBundle && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6">
            <RainfallMonitorChart data={imdPreviewBundle.rainfallSeries} />
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Thermometer className="h-4 w-4 text-emerald-600" />
                5-Day Operational Weather Forecast (Preview)
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {imdPreviewBundle.fiveDayForecast.map((f) => (
                <div key={f.day} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="min-w-[120px]">
                    <p className="font-bold text-slate-900">{f.day}</p>
                    <p className="text-[11px] text-slate-400">{f.date}</p>
                  </div>
                  <p className="flex-1 text-slate-600">{f.summary}</p>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sky-700 font-semibold">{f.rain_mm} mm</span>
                    <span className="text-slate-500">{f.min_c}°/{f.max_c}°C</span>
                    <StatusBadge status={f.level} size="xs" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* District-Wise Weather Comparison */}
      {imdPreviewBundle?.districtWeather && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">District-Wise Weather Status (Preview)</h3>
            <span className="text-[11px] text-slate-500">Adjacent Operational Districts</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">District</th>
                  <th className="px-4 py-3">IMD Warning</th>
                  <th className="px-4 py-3">Temp</th>
                  <th className="px-4 py-3">24h Rainfall</th>
                  <th className="px-4 py-3">Wind Speed</th>
                  <th className="px-4 py-3">Humidity</th>
                  <th className="px-4 py-3">Operational Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {imdPreviewBundle.districtWeather.map((d) => (
                  <tr key={d.district} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-bold text-slate-900">{d.district}</td>
                    <td className="px-4 py-3"><StatusBadge status={d.warning_level} size="xs" /></td>
                    <td className="px-4 py-3">{d.temp_c}°C</td>
                    <td className="px-4 py-3 font-semibold text-sky-700">{d.rain_24h_mm} mm</td>
                    <td className="px-4 py-3">{d.wind_kmh} km/h</td>
                    <td className="px-4 py-3">{d.humidity}%</td>
                    <td className="px-4 py-3 text-slate-600">{d.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Database-Mapped IMD Weather Observations with Coordinator Review Notes */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900">
          Logged IMD Bulletins &amp; Controller Review Notes (<code className="font-mono text-xs">weather_observations</code>)
        </h3>
        <div className="space-y-3">
          {weatherObservations.map((obs) => (
            <div key={obs.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">{obs.district}</span>
                  <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    {obs.source}
                  </span>
                  <StatusBadge status={obs.warning_level} size="xs" />
                </div>
                <span className="text-[11px] text-slate-500">
                  Valid: {formatDateTime(obs.issued_at)} → {formatDateTime(obs.valid_until)}
                </span>
              </div>
              <p className="font-semibold text-slate-800">{obs.warning_type}</p>

              {editingNoteId === obs.id ? (
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveNote(obs.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Note
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-slate-600">
                    <strong>Controller Notes:</strong> {obs.review_notes}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteId(obs.id)
                      setNoteDraft(obs.review_notes || '')
                    }}
                    className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    Edit Review Note
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Affected-Area Weather Overlay Map */}
      <ReliefMap
        markers={weatherMapMarkers}
        height="430px"
        title="Affected-Area & Cyclone Weather Overlay Map"
        subtitle="Plots IMD warning levels over affected_areas alongside preview cyclone center"
      />
    </div>
  )
}
