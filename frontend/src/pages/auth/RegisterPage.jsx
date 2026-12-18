import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Eye, EyeOff, UserPlus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { validateRegistrationForm } from '../../utils/validators'
import { IS_DEV_MOCK_MODE, ROLE_LABELS, ROLES } from '../../utils/constants'
import FileUploadZone from '../../components/common/FileUploadZone'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'

const REGISTERABLE_ROLES = [
  ROLES.VOLUNTEER,
  ROLES.NGO,
  ROLES.COORDINATOR,
  ROLES.USER,
]

export default function RegisterPage() {
  const { registerWithApi, enterDevPreview, authLoading } = useAuth()
  const { pushToast } = useNotifications()
  const navigate = useNavigate()

  const [values, setValues] = useState({
    role: ROLES.VOLUNTEER,
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    // NGO -> partner_organizations
    organization_name: '',
    registration_number: '',
    address: '',
    // Coordinator -> coordinator_profiles
    assigned_district: '',
    // Volunteer -> volunteer_profiles
    skills: '',
    vehicle_type: '',
    max_capacity: '',
  })
  const [docFile, setDocFile] = useState(null)
  const [showPwd, setShowPwd] = useState(false)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [previewSuccess, setPreviewSuccess] = useState(false)

  function update(field, val) {
    setValues((prev) => ({ ...prev, [field]: val }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError('')
    const validation = validateRegistrationForm(values)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    if (IS_DEV_MOCK_MODE) {
      setPreviewSuccess(true)
      pushToast({
        title: 'Registration Form Validated (Preview)',
        message: `Account for ${values.full_name} (${values.role}) queued with PENDING verification status in preview.`,
        variant: 'info',
      })
      enterDevPreview(values.role, {
        id: 999,
        full_name: values.full_name,
        email: values.email,
        phone: values.phone,
        role: values.role,
        account_status: 'PENDING',
        created_at: new Date().toISOString(),
      })
      navigate('/verification-status')
      return
    }

    const res = await registerWithApi(values)
    if (res.ok) {
      navigate('/verification-status')
    } else {
      setApiError(res.error)
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-extrabold text-slate-900">Stakeholder Registration</h2>
          <BackendPendingBadge endpoint="POST /api/auth/register" />
        </div>
        <p className="text-xs text-slate-500">
          Creates a <code className="font-mono">users</code> record with{' '}
          <code className="font-mono">account_status = PENDING</code> and corresponding role profile.
        </p>
      </div>

      {apiError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{apiError}</span>
        </div>
      )}

      {previewSuccess && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
          <span>Registration validated in Development Preview Mode.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Role Picker */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Select Account Role (<code className="font-mono">users.role</code>)
          </label>
          <div className="grid grid-cols-2 gap-2">
            {REGISTERABLE_ROLES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => update('role', r)}
                className={`rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                  values.role === r
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <p className="text-xs font-bold">{r}</p>
                <p className="text-[11px] text-slate-500">{ROLE_LABELS[r]}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Core users table fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              value={values.full_name}
              onChange={(e) => update('full_name', e.target.value)}
              placeholder="e.g. Dr. Kavitha Rao"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            {errors.full_name && <p className="mt-1 text-[11px] text-rose-600">{errors.full_name}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
            <input
              type="tel"
              value={values.phone}
              onChange={(e) => update('phone', e.target.value)}
              placeholder="+91 98480 00000"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            {errors.phone && <p className="mt-1 text-[11px] text-rose-600">{errors.phone}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
          <input
            type="email"
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder="name@example.org"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.email && <p className="mt-1 text-[11px] text-rose-600">{errors.email}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={values.password}
                onChange={(e) => update('password', e.target.value)}
                placeholder="Min 8 chars, 1 uppercase, 1 digit"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 pr-9 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-[11px] text-rose-600">{errors.password}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password *</label>
            <input
              type={showPwd ? 'text' : 'password'}
              value={values.confirmPassword}
              onChange={(e) => update('confirmPassword', e.target.value)}
              placeholder="Re-enter password"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-[11px] text-rose-600">{errors.confirmPassword}</p>
            )}
          </div>
        </div>

        {/* Role-Specific Schema Fields */}
        {values.role === ROLES.NGO && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
            <p className="text-xs font-bold text-indigo-900">
              Partner Organisation Details (<code className="font-mono">partner_organizations</code>)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Organisation Name *</label>
                <input
                  type="text"
                  value={values.organization_name}
                  onChange={(e) => update('organization_name', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                {errors.organization_name && (
                  <p className="mt-1 text-[11px] text-rose-600">{errors.organization_name}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Registration Number *</label>
                <input
                  type="text"
                  value={values.registration_number}
                  onChange={(e) => update('registration_number', e.target.value)}
                  placeholder="e.g. NGO-AP-2024-09120"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                {errors.registration_number && (
                  <p className="mt-1 text-[11px] text-rose-600">{errors.registration_number}</p>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Office / Warehouse Address *</label>
              <input
                type="text"
                value={values.address}
                onChange={(e) => update('address', e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              {errors.address && <p className="mt-1 text-[11px] text-rose-600">{errors.address}</p>}
            </div>
          </div>
        )}

        {values.role === ROLES.COORDINATOR && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4 space-y-3">
            <p className="text-xs font-bold text-sky-900">
              Field Controller Profile (<code className="font-mono">coordinator_profiles</code>)
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Assigned District *</label>
              <input
                type="text"
                value={values.assigned_district}
                onChange={(e) => update('assigned_district', e.target.value)}
                placeholder="e.g. Krishna, Guntur, Eluru"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              {errors.assigned_district && (
                <p className="mt-1 text-[11px] text-rose-600">{errors.assigned_district}</p>
              )}
            </div>
          </div>
        )}

        {values.role === ROLES.VOLUNTEER && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
            <p className="text-xs font-bold text-emerald-900">
              Volunteer Capabilities (<code className="font-mono">volunteer_profiles</code>)
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Field Skills *</label>
              <input
                type="text"
                value={values.skills}
                onChange={(e) => update('skills', e.target.value)}
                placeholder="First Aid, Logistics, Boat Ops, Multilingual..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              {errors.skills && <p className="mt-1 text-[11px] text-rose-600">{errors.skills}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Vehicle Type</label>
                <input
                  type="text"
                  value={values.vehicle_type}
                  onChange={(e) => update('vehicle_type', e.target.value)}
                  placeholder="4x4 Pickup / Van / Bike"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Max Capacity (kg)</label>
                <input
                  type="number"
                  value={values.max_capacity}
                  onChange={(e) => update('max_capacity', e.target.value)}
                  placeholder="500"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {values.role !== ROLES.USER && (
          <FileUploadZone
            label="Verification Credentials (ID / Registration Certificate / Authorization Letter)"
            hint="Reviewed by Platform Admin before granting operational access."
            selectedFile={docFile}
            onFileSelect={setDocFile}
          />
        )}

        <button
          type="submit"
          disabled={authLoading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          Submit Registration for Verification
        </button>
      </form>

      <p className="text-center text-xs text-slate-600">
        Already registered?{' '}
        <Link to="/login" className="font-bold text-emerald-700 hover:underline">
          Sign in here
        </Link>
      </p>
    </div>
  )
}
