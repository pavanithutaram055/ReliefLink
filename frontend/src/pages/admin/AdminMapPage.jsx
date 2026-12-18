import { usePreviewData } from '../../context/PreviewDataContext'
import ReliefMap from '../../components/maps/ReliefMap'

export default function AdminMapPage() {
  const { needReports, partnerOrganizations, affectedAreas, coordinatorProfiles } = usePreviewData()

  const markers = [
    ...needReports.map((r) => ({
      id: `rep-${r.id}`,
      category: 'Relief Request',
      title: r.report_code,
      subtitle: `${r.estimated_families} affected families • ${r.address}`,
      status: r.report_status,
      latitude: r.latitude,
      longitude: r.longitude,
      description: r.description,
      detailLink: `/requests/${r.id}`,
      meta: [
        { label: 'Estimated Families', value: r.estimated_families },
        { label: 'Categories', value: (r.requested_categories || []).join(', ') || 'General' },
      ],
    })),
    ...partnerOrganizations
      .filter((o) => o.latitude)
      .map((o) => ({
        id: `ngo-${o.id}`,
        category: 'Partner NGO Hub',
        markerType: 'NGO',
        pinLetter: 'N',
        title: o.organization_name,
        subtitle: o.address,
        status: 'NGO',
        latitude: o.latitude,
        longitude: o.longitude,
        description: `Registration: ${o.registration_number} • Status: ${o.verification_status}`,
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
      description: `Severity: ${a.severity_level} • Verification: ${a.verification_status} • Assigned District Desk: ${
        coordinatorProfiles.find((c) => c.assigned_district === a.district)?.assigned_district || 'Unassigned'
      }`,
    })),
  ]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Admin Geographical Operations Map</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Full national/regional distribution of relief requests, certified NGO hubs, and verified affected clusters.
        </p>
      </div>
      <ReliefMap
        markers={markers}
        height="580px"
        title="Platform-Wide Humanitarian Coordination Map"
        subtitle="Filter by layer (Requests, Partner NGOs, Affected Areas) or status"
      />
    </div>
  )
}
