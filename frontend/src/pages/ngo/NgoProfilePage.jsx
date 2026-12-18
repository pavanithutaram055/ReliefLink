import { useState } from 'react'
import { FileText, Save } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../../components/common/StatusBadge'
import FileUploadZone from '../../components/common/FileUploadZone'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'

export default function NgoProfilePage() {
  const { user } = useAuth()
  const { partnerOrganizations, updateNgoOrganization } = usePreviewData()
  const { pushToast } = useNotifications()

  const myOrg =
    partnerOrganizations.find((o) => o.user_id === user?.id) || partnerOrganizations[0]

  const [name, setName] = useState(myOrg?.organization_name || '')
  const [regNo, setRegNo] = useState(myOrg?.registration_number || '')
  const [address, setAddress] = useState(myOrg?.address || '')
  const [newDoc, setNewDoc] = useState(null)

  function handleSave(e) {
    e.preventDefault()
    if (!myOrg) return
    const nextDocs = newDoc
      ? [...(myOrg.submitted_documents || []), newDoc.name]
      : myOrg.submitted_documents
    updateNgoOrganization(
      myOrg.id,
      {
        organization_name: name,
        registration_number: regNo,
        address,
        submitted_documents: nextDocs,
      },
      user
    )
    setNewDoc(null)
    pushToast({
      title: 'Organisation Profile Updated (Preview)',
      message: 'Updated partner_organizations record in preview mode.',
      variant: 'success',
    })
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Organisation Profile &amp; Certification</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Mapped to <code className="font-mono">partner_organizations</code>. Verification status is controlled by Platform Admin.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {myOrg && <StatusBadge status={myOrg.verification_status} size="md" />}
          <BackendPendingBadge endpoint="PUT /api/organizations/{id}" />
        </div>
      </div>

      <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Organisation Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Registration Number</label>
            <input
              type="text"
              value={regNo}
              onChange={(e) => setRegNo(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Office / Warehouse Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-700">Uploaded Verification Documents</p>
          <div className="flex flex-wrap gap-2">
            {(myOrg?.submitted_documents || []).map((doc) => (
              <span
                key={doc}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
              >
                <FileText className="h-3.5 w-3.5 text-emerald-600" />
                {doc}
              </span>
            ))}
          </div>
        </div>

        <FileUploadZone
          label="Upload Additional Compliance Document (FCRA / 80G / Warehouse Proof)"
          selectedFile={newDoc}
          onFileSelect={setNewDoc}
        />

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            Save Organisation Profile
          </button>
        </div>
      </form>
    </div>
  )
}
