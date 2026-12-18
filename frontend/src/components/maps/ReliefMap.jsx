import { useMemo, useState } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import { ExternalLink, Layers, List, Map as MapIcon, MapPin, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from '../common/StatusBadge'
import { formatCoords } from '../../utils/formatters'
import { mapService } from '../../services/maps/mapService'
import { IS_DEV_MOCK_MODE } from '../../utils/constants'

const MARKER_COLORS = {
  CRITICAL: '#e11d48',
  FLAGGED_DUPLICATE: '#be123c',
  REJECTED: '#9f1239',
  HIGH: '#ea580c',
  PENDING: '#d97706',
  AWAITING_VERIFICATION: '#d97706',
  MODERATE: '#d97706',
  VERIFIED: '#059669',
  APPROVED: '#0d9488',
  ONGOING: '#0284c7',
  COMPLETED: '#16a34a',
  NGO: '#4f46e5',
  AREA: '#0ea5e9',
  DISTRIBUTION: '#10b981',
}

function createPinIcon(color = '#059669', label = '') {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
      <path d="M16 1C7.7 1 1 7.7 1 16c0 10.7 15 23 15 23s15-12.3 15-23C31 7.7 24.3 1 16 1z" fill="${color}" stroke="#ffffff" stroke-width="2.5"/>
      <circle cx="16" cy="15" r="5.5" fill="#ffffff"/>
      ${label ? `<text x="16" y="18" text-anchor="middle" font-size="8" font-weight="700" fill="${color}">${label}</text>` : ''}
    </svg>
  `
  return L.divIcon({
    html: svg,
    className: 'relieflink-pin-icon',
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -36],
  })
}

function FlyToLocation({ target }) {
  const map = useMap()
  if (target) {
    map.setView([target.lat, target.lng], target.zoom || 11, { animate: true })
  }
  return null
}

/**
 * Core Interactive Leaflet + OpenStreetMap Component for ReliefLink.
 * Supports:
 * - Role-scoped markers (reports, affected areas, NGO hubs, distributions)
 * - Status & category filters
 * - OpenStreetMap Nominatim location search
 * - Map / List toggle
 * - Marker detail sidebar selection
 */
export default function ReliefMap({
  markers = [],
  height = '460px',
  defaultCenter = [16.3067, 80.75],
  defaultZoom = 9,
  title = 'Geographical Relief Coordination Map',
  subtitle = 'OpenStreetMap interactive view — click any marker for operational details',
  enableToggle = true,
  enableSearch = true,
}) {
  const [viewMode, setViewMode] = useState('map')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [selectedMarker, setSelectedMarker] = useState(null)
  const [searchText, setSearchText] = useState('')
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [flyTarget, setFlyTarget] = useState(null)

  const uniqueTypes = useMemo(
    () => Array.from(new Set(markers.map((m) => m.category).filter(Boolean))),
    [markers]
  )
  const uniqueStatuses = useMemo(
    () => Array.from(new Set(markers.map((m) => m.status).filter(Boolean))),
    [markers]
  )

  const visibleMarkers = useMemo(() => {
    return markers.filter((m) => {
      if (m.latitude == null || m.longitude == null) return false
      if (typeFilter !== 'ALL' && m.category !== typeFilter) return false
      if (statusFilter !== 'ALL' && m.status !== statusFilter) return false
      return true
    })
  }, [markers, typeFilter, statusFilter])

  async function handleLocationSearch(e) {
    e.preventDefault()
    if (!searchText.trim()) return
    setSearching(true)
    setSearchError('')
    try {
      const results = await mapService.searchLocation(searchText)
      if (results && results.length > 0) {
        setFlyTarget({
          lat: parseFloat(results[0].lat),
          lng: parseFloat(results[0].lon),
          zoom: 12,
        })
      } else {
        setSearchError('No matching place found on OpenStreetMap.')
      }
    } catch {
      setSearchError('Location search requires internet access to OpenStreetMap Nominatim.')
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* Header & Controls */}
      <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
              {IS_DEV_MOCK_MODE && (
                <span className="rounded-md bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                  Sample Coordinates (Preview)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>

          {enableToggle && (
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  viewMode === 'map'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                Map View
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List View ({visibleMarkers.length})
              </button>
            </div>
          )}
        </div>

        {/* Search & Filters Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          {enableSearch && (
            <form onSubmit={handleLocationSearch} className="flex items-center gap-1.5 flex-1 min-w-[220px] max-w-sm">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search town, district, landmark..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
              >
                {searching ? '...' : 'Find'}
              </button>
            </form>
          )}

          {uniqueTypes.length > 1 && (
            <div className="flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
              >
                <option value="ALL">All Layers ({markers.length})</option>
                {uniqueTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          )}

          {uniqueStatuses.length > 1 && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="ALL">All Statuses</option>
              {uniqueStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}
        </div>

        {searchError && <p className="text-xs text-rose-600">{searchError}</p>}
      </div>

      {/* Main Content: Map or List */}
      {viewMode === 'map' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className={selectedMarker ? 'lg:col-span-8' : 'lg:col-span-12'}>
            <div style={{ height }} className="w-full relative">
              <MapContainer
                center={defaultCenter}
                zoom={defaultZoom}
                scrollWheelZoom
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {flyTarget && <FlyToLocation target={flyTarget} />}
                {visibleMarkers.map((m) => {
                  const color =
                    MARKER_COLORS[m.status] || MARKER_COLORS[m.markerType] || '#059669'
                  return (
                    <Marker
                      key={m.id}
                      position={[Number(m.latitude), Number(m.longitude)]}
                      icon={createPinIcon(color, m.pinLetter || '')}
                      eventHandlers={{
                        click: () => setSelectedMarker(m),
                      }}
                    >
                      <Popup>
                        <div className="min-w-[200px] space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900">{m.title}</span>
                          </div>
                          {m.status && <StatusBadge status={m.status} size="xs" />}
                          {m.subtitle && <p className="text-slate-600">{m.subtitle}</p>}
                          {m.description && (
                            <p className="text-slate-700 line-clamp-3">{m.description}</p>
                          )}
                          <p className="text-[11px] text-slate-400">
                            {formatCoords(m.latitude, m.longitude)}
                          </p>
                          {m.detailLink && (
                            <Link
                              to={m.detailLink}
                              className="inline-flex items-center gap-1 pt-1 font-semibold text-emerald-700 hover:underline"
                            >
                              Open Full Record <ExternalLink className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  )
                })}
              </MapContainer>
            </div>
          </div>

          {selectedMarker && (
            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      {selectedMarker.category || 'Relief Marker'}
                    </span>
                    <h4 className="text-base font-bold text-slate-900 mt-0.5">
                      {selectedMarker.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMarker(null)}
                    className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {selectedMarker.status && <StatusBadge status={selectedMarker.status} />}

                {selectedMarker.subtitle && (
                  <p className="text-xs font-medium text-slate-700">{selectedMarker.subtitle}</p>
                )}

                {selectedMarker.description && (
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedMarker.description}
                  </p>
                )}

                <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Coordinates</span>
                    <span className="font-mono font-medium text-slate-800">
                      {formatCoords(selectedMarker.latitude, selectedMarker.longitude)}
                    </span>
                  </div>
                  {selectedMarker.meta?.map((row) => (
                    <div key={row.label} className="flex justify-between gap-2">
                      <span className="text-slate-500">{row.label}</span>
                      <span className="font-medium text-slate-800 text-right">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {selectedMarker.detailLink && (
                <Link
                  to={selectedMarker.detailLink}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                >
                  Inspect Full Request &amp; Timeline
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
          {visibleMarkers.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 transition"
            >
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900">{m.title}</p>
                    <span className="text-[11px] font-medium text-slate-500">• {m.category}</span>
                  </div>
                  {m.subtitle && <p className="text-xs text-slate-600">{m.subtitle}</p>}
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {formatCoords(m.latitude, m.longitude)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {m.status && <StatusBadge status={m.status} size="xs" />}
                {m.detailLink && (
                  <Link
                    to={m.detailLink}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                  >
                    Details
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Map Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-600">
        <span className="font-semibold text-slate-700">Legend:</span>
        {[
          { label: 'Critical / Duplicate', color: '#e11d48' },
          { label: 'Pending Verification', color: '#d97706' },
          { label: 'Verified / Approved', color: '#059669' },
          { label: 'Ongoing Relief', color: '#0284c7' },
          { label: 'Partner NGO Hub', color: '#4f46e5' },
        ].map((item) => (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
            {item.label}
          </span>
        ))}
        <span className="ml-auto text-[10px] text-slate-400">
          Static coordinates only — live GPS tracking requires backend support.
        </span>
      </div>
    </div>
  )
}
