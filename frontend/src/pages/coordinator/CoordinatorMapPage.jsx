import { usePreviewData } from '../../context/PreviewDataContext'
import ReliefMap from '../../components/maps/ReliefMap'

export default function CoordinatorMapPage() {
  const { needReports, affectedAreas, partnerOrganizations } = usePreviewData()

  const markers = [
    ...needReports.map((r) => ({
      id: `rep-${r.id}`,
      category: 'Assigned Request',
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
      category: 'Affected Area Cluster',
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
        category: 'Certified NGO Depot',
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
        <h1 className="text-2xl font-extrabold text-slate-900">District Operations Map</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Interactive geographical overview of assigned field reports, affected clusters, and certified NGO supply hubs.
        </p>
      </div>
      <ReliefMap
        markers={markers}
        height="580px"
        title="Field Controller Geographical Coordination Map"
        subtitle="Click any marker to open request verification details or inspect affected clusters"
      />
    </div>
  )
}
