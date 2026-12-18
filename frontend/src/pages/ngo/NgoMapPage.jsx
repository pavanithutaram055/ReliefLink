import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import ReliefMap from '../../components/maps/ReliefMap'

export default function NgoMapPage() {
  const { user } = useAuth()
  const { partnerOrganizations, needReports, affectedAreas } = usePreviewData()
  const myOrg =
    partnerOrganizations.find((o) => o.user_id === user?.id) || partnerOrganizations[0]

  const markers = [
    ...(myOrg?.latitude
      ? [
          {
            id: `org-${myOrg.id}`,
            category: 'My NGO Warehouse',
            markerType: 'NGO',
            pinLetter: 'N',
            title: myOrg.organization_name,
            subtitle: myOrg.address,
            status: 'NGO',
            latitude: myOrg.latitude,
            longitude: myOrg.longitude,
          },
        ]
      : []),
    ...needReports
      .filter((r) => ['VERIFIED', 'APPROVED', 'ONGOING', 'COMPLETED'].includes(r.report_status))
      .map((r) => ({
        id: `rep-${r.id}`,
        category: 'Eligible Assistance Request',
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
      category: 'Affected Area',
      markerType: 'AREA',
      pinLetter: 'A',
      title: a.area_name,
      subtitle: `${a.district}, ${a.state}`,
      status: a.severity_level,
      latitude: a.latitude,
      longitude: a.longitude,
    })),
  ]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">NGO Relief Coverage Map</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          View verified assistance requests, affected clusters, and your organization depot (unauthorized PII hidden).
        </p>
      </div>
      <ReliefMap
        markers={markers}
        height="560px"
        title="Partner NGO Operational Map"
        subtitle="Only verified & eligible requests are plotted for NGO coordination"
      />
    </div>
  )
}
