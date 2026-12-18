import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import ReliefMap from '../../components/maps/ReliefMap'

export default function BeneficiaryMapPage() {
  const { user } = useAuth()
  const { needReports, affectedAreas, partnerOrganizations } = usePreviewData()

  const myReports = needReports.filter((r) => r.reporter_id === user?.id)

  const markers = [
    ...myReports.map((r) => ({
      id: `rep-${r.id}`,
      category: 'My Request',
      title: r.report_code,
      subtitle: r.address,
      status: r.report_status,
      latitude: r.latitude,
      longitude: r.longitude,
      detailLink: `/requests/${r.id}`,
    })),
    ...affectedAreas.map((a) => ({
      id: `area-${a.id}`,
      category: 'Monitored Affected Area',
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
        category: 'Verified NGO Relief Center',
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
        <h1 className="text-2xl font-extrabold text-slate-900">Nearby Relief Points &amp; Request Map</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          View your submitted assistance requests alongside verified NGO relief hubs and active affected zones.
        </p>
      </div>
      <ReliefMap
        markers={markers}
        height="540px"
        title="Citizen Relief Assistance Map"
        subtitle="Other households' personal details are strictly hidden for privacy"
      />
    </div>
  )
}
