import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import ReliefMap from '../../components/maps/ReliefMap'

export default function VolunteerMapPage() {
  const { user } = useAuth()
  const { needReports, affectedAreas, partnerOrganizations } = usePreviewData()

  const myReports = needReports.filter((r) => r.reporter_id === user?.id)

  const markers = [
    ...myReports.map((r) => ({
      id: `rep-${r.id}`,
      category: 'My Submitted Request',
      title: r.report_code,
      subtitle: `${r.estimated_families} families • ${r.address}`,
      status: r.report_status,
      latitude: r.latitude,
      longitude: r.longitude,
      description: r.description,
      detailLink: `/requests/${r.id}`,
    })),
    ...affectedAreas.map((a) => ({
      id: `area-${a.id}`,
      category: 'Permitted Affected Area',
      markerType: 'AREA',
      pinLetter: 'A',
      title: a.area_name,
      subtitle: `${a.district}, ${a.state}`,
      status: a.severity_level,
      latitude: a.latitude,
      longitude: a.longitude,
    })),
    ...partnerOrganizations
      .filter((o) => o.verification_status === 'VERIFIED' && o.latitude)
      .map((o) => ({
        id: `ngo-${o.id}`,
        category: 'Pickup NGO Depot',
        markerType: 'NGO',
        pinLetter: 'N',
        title: o.organization_name,
        subtitle: o.address,
        status: 'NGO',
        latitude: o.latitude,
        longitude: o.longitude,
      })),
  ]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Volunteer Relief Coordination Map</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          View your submitted request locations, nearby affected areas, and certified NGO pickup depots.
        </p>
      </div>
      <ReliefMap
        markers={markers}
        height="560px"
        title="Volunteer Operational Map"
        subtitle="Static coordinates — live route tracking is not enabled without backend support"
      />
    </div>
  )
}
