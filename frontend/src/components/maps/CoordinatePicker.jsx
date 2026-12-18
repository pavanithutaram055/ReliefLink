import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { MapPin } from 'lucide-react'

const pinIcon = L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="38" viewBox="0 0 32 40"><path d="M16 1C7.7 1 1 7.7 1 16c0 10.7 15 23 15 23s15-12.3 15-23C31 7.7 24.3 1 16 1z" fill="#059669" stroke="#ffffff" stroke-width="2.5"/><circle cx="16" cy="15" r="5" fill="#ffffff"/></svg>`,
  className: 'relieflink-picker-pin',
  iconSize: [30, 38],
  iconAnchor: [15, 38],
})

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)))
    },
  })
  return null
}

export default function CoordinatePicker({ latitude, longitude, onPick }) {
  const hasCoords =
    latitude !== '' &&
    longitude !== '' &&
    !Number.isNaN(Number(latitude)) &&
    !Number.isNaN(Number(longitude))

  const center = hasCoords ? [Number(latitude), Number(longitude)] : [16.3067, 80.75]

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700 inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-emerald-600" />
          Click anywhere on the map to pin exact coordinates
        </span>
        {hasCoords && (
          <span className="font-mono text-[11px] text-emerald-700 font-semibold">
            {Number(latitude).toFixed(5)}, {Number(longitude).toFixed(5)}
          </span>
        )}
      </div>
      <div className="h-56 w-full rounded-xl overflow-hidden border border-slate-300">
        <MapContainer center={center} zoom={9} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={onPick} />
          {hasCoords && <Marker position={center} icon={pinIcon} />}
        </MapContainer>
      </div>
    </div>
  )
}
