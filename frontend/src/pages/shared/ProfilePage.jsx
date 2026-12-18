import { useState } from 'react'
import { Save, ShieldCheck, UserCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../../components/common/StatusBadge'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'
import { ROLES, VOLUNTEER_AVAILABILITY } from '../../utils/constants'
import { formatDateTime } from '../../utils/formatters'

export default function ProfilePage() {
  const { user, updateCurrentUserLocally } = useAuth()
  const {
    volunteerProfiles,
    coordinatorProfiles,
    partnerOrganizations,
    verificationRecords,
    updateVolunteerProfileData,
    updateNgoOrganization,
  } = usePreviewData()
  const { pushToast } = useNotifications()

  const volProfile = volunteerProfiles.find((v) => v.user_id === user?.id)
  const coordProfile = coordinatorProfiles.find((c) => c.user_id === user?.id)
  const ngoProfile = partnerOrganizations.find((o) => o.user_id === user?.id)
  const myRecords = verificationRecords.filter((r) => r.user_id === user?.id)

  const [fullName, setFullName] = useState(user?.full_name || '')
  const [phone, setPhone] = useState(user?.phone || '')

  // Volunteer fields
  const [availability, setAvailability] = useState(volProfile?.availability || 'AVAILABLE')
  const [skills, setSkills] = useState(volProfile?.skills || '')
  const [vehicleType, setVehicleType] = useState(volProfile?.vehicle_type || '')
  const [maxCapacity, setMaxCapacity] = useState(volProfile?.max_capacity || '')

  // NGO fields
  const [orgName, setOrgName] = useState(ngoProfile?.organization_name || '')
  const [regNumber, setRegNumber] = useState(ngoProfile?.registration_number || '')
  const [orgAddress, setOrgAddress] = useState(ngoProfile?.address || '')

  function handleSave(e) {
    e.preventDefault()
    updateCurrentUserLocally({ full_name: fullName, phone })
    if (user?.role === ROLES.VOLUNTEER && volProfile) {
      updateVolunteerProfileData(
        user.id,
        { availability, skills, vehicle_type: vehicleType, max_capacity: Number(maxCapacity) || 0 },
        user
      )
    }
    if (user?.role === ROLES.NGO && ngoProfile) {
      updateNgoOrganization(
        ngoProfile.id,
        { organization_name: orgName, registration_number: regNumber, address: orgAddress },
        user
      )
    }
    pushToast({
      title: 'Profile Updated (Preview)',
      message: 'Changes applied locally. Backend persistence awaits UserController PUT API.',
      variant: 'success',
    })
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Profile &amp; Verification</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage account details mapped to <code className="font-mono">users</code> and your role profile table.
          </p>
        </div>
        <BackendPendingBadge endpoint="PUT /api/users/{id}" />
      </div>

      <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200">
              <UserCircle className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{user?.full_name}</h2>
              <p className="text-xs text-slate-500">{user?.email} • Role: {user?.role}</p>
            </div>
          </div>
          <StatusBadge status={user?.account_status} size="md" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {user?.role === ROLES.VOLUNTEER && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
              Volunteer Profile (<code className="font-mono">volunteer_profiles</code>)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Availability</label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  {Object.values(VOLUNTEER_AVAILABILITY).map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle Type</label>
                <input
                  type="text"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Max Capacity (kg)</label>
                <input
                  type="number"
                  value={maxCapacity}
                  onChange={(e) => setMaxCapacity(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Skills</label>
              <textarea
                rows={2}
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>
        )}

        {user?.role === ROLES.COORDINATOR && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4 space-y-2 text-xs">
            <h3 className="font-bold uppercase tracking-wider text-sky-900">
              Field Controller Assignment (<code className="font-mono">coordinator_profiles</code>)
            </h3>
            <p className="text-slate-700">
              Assigned District: <strong>{coordProfile?.assigned_district || 'Krishna'}</strong> (Managed by Admin)
            </p>
          </div>
        )}

        {user?.role === ROLES.NGO && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900">
              Partner Organisation (<code className="font-mono">partner_organizations</code>)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Organisation Name</label>
                <input
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Registration Number</label>
                <input
                  type="text"
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
              <input
                type="text"
                value={orgAddress}
                onChange={(e) => setOrgAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition cursor-pointer"
          >
            <Save className="h-4 w-4" />
            Save Profile Changes
          </button>
        </div>
      </form>

      {/* Verification Audit Trail */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900">Verification History</h3>
        </div>
        {myRecords.length === 0 ? (
          <p className="text-xs text-slate-500">No verification records logged for this user.</p>
        ) : (
          <div className="space-y-2">
            {myRecords.map((rec) => (
              <div key={rec.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">{rec.verification_type}</span>
                  <StatusBadge status={rec.status} size="xs" />
                </div>
                <p className="mt-1 text-slate-600">{rec.remarks}</p>
                <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(rec.verified_at)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
