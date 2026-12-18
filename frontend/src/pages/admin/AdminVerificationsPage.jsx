import { useState } from 'react'
import { CheckCircle2, FileText, XCircle } from 'lucide-react'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../../components/common/StatusBadge'
import Modal from '../../components/common/Modal'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'
import { formatDateTime } from '../../utils/formatters'

export default function AdminVerificationsPage() {
  const { user: adminUser } = useAuth()
  const {
    users,
    partnerOrganizations,
    coordinatorProfiles,
    volunteerProfiles,
    verificationRecords,
    decideUserVerification,
  } = usePreviewData()
  const { pushToast, addNotification } = useNotifications()

  const [roleFilter, setRoleFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('PENDING')
  const [selectedUser, setSelectedUser] = useState(null)
  const [decision, setDecision] = useState('VERIFIED')
  const [remarks, setRemarks] = useState('')

  const candidates = users.filter((u) => {
    if (u.role === 'ADMIN') return false
    if (roleFilter !== 'ALL' && u.role !== roleFilter) return false
    if (statusFilter !== 'ALL' && u.account_status !== statusFilter) return false
    return true
  })

  function getRoleProfile(u) {
    if (u.role === 'NGO') return partnerOrganizations.find((o) => o.user_id === u.id)
    if (u.role === 'COORDINATOR') return coordinatorProfiles.find((c) => c.user_id === u.id)
    if (u.role === 'VOLUNTEER') return volunteerProfiles.find((v) => v.user_id === u.id)
    return null
  }

  function openReviewModal(u, defaultDecision) {
    setSelectedUser(u)
    setDecision(defaultDecision)
    setRemarks('')
  }

  function handleConfirmDecision(e) {
    e.preventDefault()
    if (!selectedUser || !remarks.trim()) return

    decideUserVerification({
      userId: selectedUser.id,
      verifiedById: adminUser.id,
      verifierName: adminUser.full_name,
      status: decision,
      remarks,
      verificationType: `${selectedUser.role}_REGISTRATION`,
    })
    addNotification({
      target_roles: [selectedUser.role],
      type: 'VERIFICATION_RESULT',
      title: `Account Registration ${decision}`,
      message: `${selectedUser.full_name}: ${remarks}`,
      sender_name: adminUser.full_name,
      sender_role: 'ADMIN',
      related_report_code: `USER-${selectedUser.id}`,
      link: '/verification-status',
    })
    pushToast({
      title: `Account ${decision} (Preview)`,
      message: `Recorded decision in verification_records for ${selectedUser.full_name}.`,
      variant: decision === 'VERIFIED' ? 'success' : 'warning',
    })
    setSelectedUser(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Stakeholder Verifications</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect submitted credentials for NGOs, Field Controllers, and Volunteers before granting operational privileges.
          </p>
        </div>
        <BackendPendingBadge endpoint="POST /api/verifications" />
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'NGO', 'COORDINATOR', 'VOLUNTEER', 'USER'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                roleFilter === r
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['PENDING', 'VERIFIED', 'REJECTED', 'ALL'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                statusFilter === st
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Candidate Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {candidates.map((u) => {
          const profile = getRoleProfile(u)
          const docs = profile?.submitted_documents || []
          const pastRecords = verificationRecords.filter((vr) => vr.user_id === u.id)

          return (
            <div
              key={u.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{u.full_name}</h3>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {u.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {u.email} • {u.phone}
                    </p>
                  </div>
                  <StatusBadge status={u.account_status} />
                </div>

                {/* Role-Specific Profile Details */}
                {u.role === 'NGO' && profile && (
                  <div className="rounded-xl bg-indigo-50/50 border border-indigo-200 p-3 text-xs space-y-1">
                    <p className="font-bold text-indigo-950">{profile.organization_name}</p>
                    <p className="text-slate-600">Reg No: <strong>{profile.registration_number}</strong></p>
                    <p className="text-slate-600">{profile.address}</p>
                  </div>
                )}

                {u.role === 'COORDINATOR' && profile && (
                  <div className="rounded-xl bg-sky-50/50 border border-sky-200 p-3 text-xs">
                    Assigned District: <strong className="text-sky-950">{profile.assigned_district}</strong>
                  </div>
                )}

                {u.role === 'VOLUNTEER' && profile && (
                  <div className="rounded-xl bg-emerald-50/50 border border-emerald-200 p-3 text-xs space-y-1">
                    <p><strong>Skills:</strong> {profile.skills}</p>
                    <p><strong>Vehicle:</strong> {profile.vehicle_type} ({profile.max_capacity} kg)</p>
                  </div>
                )}

                {/* Submitted Documents */}
                {docs.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Submitted Documents
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {docs.map((doc) => (
                        <span
                          key={doc}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                        >
                          <FileText className="h-3.5 w-3.5 text-emerald-600" />
                          {doc}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {pastRecords.length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-600">
                    <strong>Latest Remark ({formatDateTime(pastRecords[0].verified_at)}):</strong>{' '}
                    {pastRecords[0].remarks}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => openReviewModal(u, 'REJECTED')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Reject with Reason
                </button>
                <button
                  type="button"
                  onClick={() => openReviewModal(u, 'VERIFIED')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve &amp; Verify
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Decision Modal */}
      <Modal
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title={`${decision === 'VERIFIED' ? 'Approve' : 'Reject'} Stakeholder Registration`}
        subtitle={
          selectedUser ? `${selectedUser.full_name} (${selectedUser.role} — ${selectedUser.email})` : ''
        }
      >
        <form onSubmit={handleConfirmDecision} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Decision Status (<code className="font-mono">verification_records.status</code>)
            </label>
            <select
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
            >
              <option value="VERIFIED">VERIFIED (Approve Account)</option>
              <option value="REJECTED">REJECTED (Decline Registration)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Official Verification Remarks / Rejection Reason <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Document which IDs/certificates were checked or why the registration is rejected..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSelectedUser(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer ${
                decision === 'VERIFIED'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              Confirm {decision}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
