import { useState } from 'react'
import { usePreviewData } from '../../context/PreviewDataContext'
import DataTable from '../../components/tables/DataTable'
import StatusBadge from '../../components/common/StatusBadge'
import { formatDateTime, formatQuantity } from '../../utils/formatters'

export default function AdminOperationsPage() {
  const {
    partnerOrganizations,
    coordinatorProfiles,
    volunteerProfiles,
    users,
    resourceOffers,
    beneficiaries,
    beneficiaryDistributions,
  } = usePreviewData()
  const [tab, setTab] = useState('ngos')

  const ngosEnriched = partnerOrganizations.map((o) => {
    const contact = users.find((u) => u.id === o.user_id)
    const offersCount = resourceOffers.filter((ro) => ro.ngo_id === o.id).length
    return { ...o, contact_name: contact?.full_name || '—', offersCount }
  })

  const coordsEnriched = coordinatorProfiles.map((c) => {
    const u = users.find((x) => x.id === c.user_id)
    return { ...c, full_name: u?.full_name || '—', email: u?.email || '—', account_status: u?.account_status || 'PENDING' }
  })

  const volsEnriched = volunteerProfiles.map((v) => {
    const u = users.find((x) => x.id === v.user_id)
    return { ...v, full_name: u?.full_name || '—', phone: u?.phone || '—', account_status: u?.account_status || 'PENDING' }
  })

  const distsEnriched = beneficiaryDistributions.map((d) => {
    const b = beneficiaries.find((x) => x.id === d.beneficiary_id)
    return { ...d, beneficiary_code: b?.beneficiary_code || '—', household_name: b?.household_name || '—', village: b?.village || '—' }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">NGO, Coordinator &amp; Distribution Oversight</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Monitor certified partner organizations, district field controllers, volunteer readiness, and household distributions.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'ngos', label: `Partner NGOs (${ngosEnriched.length})` },
          { id: 'coordinators', label: `Field Controllers (${coordsEnriched.length})` },
          { id: 'volunteers', label: `Volunteers (${volsEnriched.length})` },
          { id: 'distributions', label: `Distributions (${distsEnriched.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              tab === t.id
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'ngos' && (
        <DataTable
          data={ngosEnriched}
          searchPlaceholder="Search organisation, reg no, address..."
          columns={[
            { header: 'Organisation', accessor: 'organization_name', render: (o) => <span className="font-bold text-slate-900">{o.organization_name}</span> },
            { header: 'Reg. Number', accessor: 'registration_number', render: (o) => <span className="font-mono">{o.registration_number}</span> },
            { header: 'Primary Contact', accessor: 'contact_name' },
            { header: 'Address', accessor: 'address' },
            { header: 'Resource Lots', accessor: 'offersCount' },
            { header: 'Status', accessor: 'verification_status', render: (o) => <StatusBadge status={o.verification_status} size="xs" /> },
          ]}
        />
      )}

      {tab === 'coordinators' && (
        <DataTable
          data={coordsEnriched}
          searchPlaceholder="Search controller or district..."
          columns={[
            { header: 'Field Controller', accessor: 'full_name', render: (c) => <span className="font-bold text-slate-900">{c.full_name}</span> },
            { header: 'Email', accessor: 'email' },
            { header: 'Assigned District', accessor: 'assigned_district', render: (c) => <span className="font-semibold text-sky-800">{c.assigned_district}</span> },
            { header: 'Account Status', accessor: 'account_status', render: (c) => <StatusBadge status={c.account_status} size="xs" /> },
          ]}
        />
      )}

      {tab === 'volunteers' && (
        <DataTable
          data={volsEnriched}
          searchPlaceholder="Search volunteer, skills, vehicle..."
          columns={[
            { header: 'Volunteer', accessor: 'full_name', render: (v) => <span className="font-bold text-slate-900">{v.full_name}</span> },
            { header: 'Availability', accessor: 'availability', render: (v) => <StatusBadge status={v.availability} size="xs" /> },
            { header: 'Vehicle', accessor: 'vehicle_type' },
            { header: 'Capacity (kg)', accessor: 'max_capacity' },
            { header: 'Skills', accessor: 'skills' },
            { header: 'Account Status', accessor: 'account_status', render: (v) => <StatusBadge status={v.account_status} size="xs" /> },
          ]}
        />
      )}

      {tab === 'distributions' && (
        <DataTable
          data={distsEnriched}
          searchPlaceholder="Search beneficiary code, household, resource..."
          columns={[
            { header: 'Beneficiary', accessor: 'beneficiary_code', render: (d) => <div><p className="font-mono font-bold text-slate-900">{d.beneficiary_code}</p><p className="text-[11px] text-slate-500">{d.household_name}</p></div> },
            { header: 'Village', accessor: 'village' },
            { header: 'Resource', accessor: 'resource_type' },
            { header: 'Quantity', key: 'qty', render: (d) => formatQuantity(d.quantity, d.unit) },
            { header: 'Delivered At', accessor: 'delivered_at', render: (d) => formatDateTime(d.delivered_at) },
            { header: 'Status', accessor: 'verification_status', render: (d) => <StatusBadge status={d.verification_status} size="xs" /> },
          ]}
        />
      )}
    </div>
  )
}
