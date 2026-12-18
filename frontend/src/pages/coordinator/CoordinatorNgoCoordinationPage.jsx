import { useState } from 'react'
import { Building2, CheckCircle2, MessageSquare, Plus, RefreshCw, Send, UserPlus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../../components/common/StatusBadge'
import Modal from '../../components/common/Modal'
import { RESOURCE_UNITS } from '../../utils/constants'
import { formatDateTime, formatQuantity } from '../../utils/formatters'

export default function CoordinatorNgoCoordinationPage() {
  const { user } = useAuth()
  const {
    partnerOrganizations,
    resourceOffers,
    aidNeeds,
    affectedAreas,
    ngoResourceRequests,
    ngoResourceRequestItems,
    ngoMessages,
    allocations,
    createAidNeedAndNgoRequest,
    confirmNgoAllocation,
    addNgoMessage,
    reviseNgoResourceRequest,
    approachAnotherNgo,
  } = usePreviewData()
  const { pushToast, addNotification } = useNotifications()

  const certifiedNgos = partnerOrganizations.filter((o) => o.verification_status === 'VERIFIED')

  const [openCreate, setOpenCreate] = useState(false)
  const [form, setForm] = useState({
    affectedAreaId: affectedAreas[0]?.id || '',
    resourceName: '',
    requiredQuantity: '',
    unit: 'Kits',
    priority: 'HIGH',
    ngoId: certifiedNgos[0]?.id || '',
    resourceOfferId: resourceOffers[0]?.id || '',
  })

  const [replyDrafts, setReplyDrafts] = useState({})
  const [reviseTarget, setReviseTarget] = useState(null)
  const [revisedQty, setRevisedQty] = useState('')
  const [revisedNote, setRevisedNote] = useState('')

  const [fallbackTarget, setFallbackTarget] = useState(null)
  const [fallbackNgoId, setFallbackNgoId] = useState('')
  const [fallbackQty, setFallbackQty] = useState('')
  const [fallbackNote, setFallbackNote] = useState('')

  function handleCreateNeed(e) {
    e.preventDefault()
    if (!form.resourceName.trim() || !form.requiredQuantity) return
    createAidNeedAndNgoRequest({ ...form, coordinator: user })
    addNotification({
      target_roles: ['NGO'],
      type: 'RESOURCE_REQUEST',
      title: `NGO Resource Request Received: ${form.resourceName}`,
      message: `Field Controller requested ${form.requiredQuantity} ${form.unit} (${form.priority} priority).`,
      sender_name: user.full_name,
      sender_role: user.role,
      related_report_code: 'AID-NEED',
      link: '/ngo/requests',
    })
    pushToast({
      title: 'Aid Need & NGO Request Sent (Preview)',
      message: `Routed ${form.requiredQuantity} ${form.unit} request to selected certified NGO.`,
      variant: 'success',
    })
    setForm((p) => ({ ...p, resourceName: '', requiredQuantity: '' }))
    setOpenCreate(false)
  }

  function handleConfirmAllocation(reqId) {
    confirmNgoAllocation({ requestId: reqId, coordinator: user })
    addNotification({
      target_roles: ['NGO', 'USER', 'VOLUNTEER'],
      type: 'ALLOCATION_CONFIRMED',
      title: `Resource Allocation Confirmed (NGO-REQ-${reqId})`,
      message: `Field Controller confirmed allocation on NGO-REQ-${reqId}. Dispatch planning initiated.`,
      sender_name: user.full_name,
      sender_role: user.role,
      related_request_id: reqId,
      related_report_code: `NGO-REQ-${reqId}`,
      link: '/ngo/deliveries',
    })
    pushToast({
      title: 'Allocation Confirmed (Preview)',
      message: `Created allocations record and updated aid_needs fulfillment for request #${reqId}.`,
      variant: 'success',
    })
  }

  function handleReply(e, reqId) {
    e.preventDefault()
    const text = (replyDrafts[reqId] || '').trim()
    if (!text) return
    addNgoMessage({
      ngoRequestId: reqId,
      sender: user,
      messageType: 'CLARIFICATION',
      message: text,
    })
    addNotification({
      target_roles: ['NGO'],
      type: 'COORDINATOR_MESSAGE',
      title: `Field Controller Replied on NGO-REQ-${reqId}`,
      message: text,
      sender_name: user.full_name,
      sender_role: user.role,
      related_request_id: reqId,
      related_report_code: `NGO-REQ-${reqId}`,
      link: '/ngo/requests',
    })
    pushToast({
      title: 'Message Sent to NGO',
      message: `Added clarification to NGO-REQ-${reqId}.`,
      variant: 'success',
    })
    setReplyDrafts((prev) => ({ ...prev, [reqId]: '' }))
  }

  function openReviseModal(req, item) {
    setReviseTarget(req)
    setRevisedQty(String(item?.offered_quantity || item?.requested_quantity || ''))
    setRevisedNote('')
  }

  function handleReviseSubmit(e) {
    e.preventDefault()
    if (!reviseTarget || !revisedQty) return
    reviseNgoResourceRequest({
      ngoRequestId: reviseTarget.id,
      revisedQuantity: Number(revisedQty),
      note: revisedNote.trim() || 'Adjusted quantity to match available warehouse lot.',
      coordinator: user,
    })
    addNotification({
      target_roles: ['NGO'],
      type: 'REVISED_RESOURCE_REQUEST',
      title: `Revised Resource Request Received — NGO-REQ-${reviseTarget.id}`,
      message: `Field Controller revised quantity to ${revisedQty}. ${revisedNote.trim()}`,
      sender_name: user.full_name,
      sender_role: user.role,
      related_request_id: reviseTarget.id,
      related_report_code: `NGO-REQ-${reviseTarget.id}`,
      link: '/ngo/requests',
    })
    pushToast({
      title: 'Revised Request Sent to NGO',
      message: `NGO-REQ-${reviseTarget.id} updated to ${revisedQty} units and reopened for NGO response.`,
      variant: 'success',
    })
    setReviseTarget(null)
  }

  function openFallbackModal(req, item) {
    const alternate = certifiedNgos.find((o) => o.id !== req.ngo_id) || certifiedNgos[0]
    const remaining = Math.max(
      1,
      Number(item?.requested_quantity || 0) - Number(item?.offered_quantity || 0)
    )
    setFallbackTarget(req)
    setFallbackNgoId(String(alternate?.id || ''))
    setFallbackQty(String(remaining))
    setFallbackNote('')
  }

  function handleFallbackSubmit(e) {
    e.preventDefault()
    if (!fallbackTarget || !fallbackNgoId || !fallbackQty) return
    const newId = approachAnotherNgo({
      aidNeedId: fallbackTarget.aid_need_id,
      ngoId: Number(fallbackNgoId),
      requestedQuantity: Number(fallbackQty),
      note: fallbackNote.trim(),
      coordinator: user,
    })
    const targetOrg = certifiedNgos.find((o) => o.id === Number(fallbackNgoId))
    addNotification({
      target_roles: ['NGO'],
      type: 'RESOURCE_REQUEST',
      title: `New Resource Request Sent to ${targetOrg?.organization_name || 'Certified NGO'}`,
      message: `Requesting ${fallbackQty} units (alternate sourcing from NGO-REQ-${fallbackTarget.id}). ${fallbackNote.trim()}`,
      sender_name: user.full_name,
      sender_role: user.role,
      related_request_id: newId,
      related_report_code: `NGO-REQ-${newId}`,
      link: '/ngo/requests',
    })
    pushToast({
      title: 'Alternate Certified NGO Approached',
      message: `Created NGO-REQ-${newId} for ${targetOrg?.organization_name}.`,
      variant: 'success',
    })
    setFallbackTarget(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Certified NGOs &amp; Two-Way Resource Allocation
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Coordinate with certified NGOs, review partial/rejected offers with reasons, exchange messages, send revised requests, or approach alternate certified NGOs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpenCreate(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Create Aid Need &amp; Request NGO
        </button>
      </div>

      {/* Certified Partner NGOs Directory */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Building2 className="h-4 w-4 text-indigo-600" />
          Certified Partner NGOs &amp; Available Inventory ({certifiedNgos.length})
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {certifiedNgos.map((ngo) => {
            const offers = resourceOffers.filter((r) => r.ngo_id === ngo.id)
            return (
              <div key={ngo.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{ngo.organization_name}</h3>
                    <p className="text-xs text-slate-500">
                      Reg: <span className="font-mono">{ngo.registration_number}</span> • {ngo.address}
                    </p>
                  </div>
                  <StatusBadge status={ngo.verification_status} size="xs" />
                </div>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50">
                  {offers.map((o) => (
                    <div key={o.id} className="flex items-center justify-between px-3 py-2 text-xs">
                      <span className="font-medium text-slate-800">{o.resource_name}</span>
                      <span className="font-bold text-emerald-700">
                        {formatQuantity(Number(o.total_quantity) - Number(o.reserved_quantity), o.unit)} free
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Interactive Two-Way NGO Resource Request Negotiation Cards */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900">
          Active NGO Resource Requests &amp; Two-Way Conversations ({ngoResourceRequests.length})
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {ngoResourceRequests.map((req) => {
            const need = aidNeeds.find((n) => n.id === req.aid_need_id)
            const area = affectedAreas.find((a) => a.id === need?.affected_area_id)
            const ngo = partnerOrganizations.find((o) => o.id === req.ngo_id)
            const item = ngoResourceRequestItems.find((i) => i.request_id === req.id)
            const thread = ngoMessages.filter((m) => m.ngo_request_id === req.id)

            return (
              <div
                key={req.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] font-bold text-indigo-700">
                      NGO-REQ-{req.id} • {ngo?.organization_name}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                      {need?.resource_name} ({area?.area_name})
                    </h3>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusBadge status={req.response_status} size="xs" />
                    <StatusBadge status={req.coordinator_decision} size="xs" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
                  <div>
                    <p className="text-slate-500">Requested Qty</p>
                    <p className="font-bold text-slate-900">
                      {formatQuantity(item?.requested_quantity ?? need?.required_quantity, need?.unit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">NGO Offered Qty</p>
                    <p className="font-bold text-emerald-700">
                      {formatQuantity(item?.offered_quantity ?? 0, need?.unit)}
                    </p>
                  </div>
                </div>

                {req.rejection_reason && (
                  <p className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-950">
                    <strong>NGO Response Reason:</strong> {req.rejection_reason}
                  </p>
                )}

                {/* Two-Way Conversation Thread */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
                  <p className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5 text-sky-600" />
                    Conversation History ({thread.length})
                  </p>
                  {thread.length > 0 && (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {thread.map((m) => (
                        <div
                          key={m.id}
                          className={`rounded-lg border p-2 text-[11px] ${
                            m.sender_role === 'COORDINATOR'
                              ? 'border-sky-200 bg-sky-50/60 ml-3'
                              : 'border-slate-200 bg-white mr-3'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900">
                              {m.sender_name} ({m.sender_role})
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {formatDateTime(m.created_at)}
                            </span>
                          </div>
                          <p className="text-slate-700 mt-0.5">{m.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  <form onSubmit={(e) => handleReply(e, req.id)} className="flex gap-1.5">
                    <input
                      type="text"
                      value={replyDrafts[req.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [req.id]: e.target.value }))
                      }
                      placeholder="Reply to NGO or ask for clarification..."
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <Send className="h-3 w-3" /> Send
                    </button>
                  </form>
                </div>

                {/* Action Bar: Confirm, Revise, or Approach Alternate NGO */}
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openReviseModal(req, item)}
                    className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Revise Request
                  </button>
                  <button
                    type="button"
                    onClick={() => openFallbackModal(req, item)}
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Approach Another NGO
                  </button>
                  {['ACCEPTED', 'PARTIALLY_ACCEPTED'].includes(req.response_status) &&
                    req.coordinator_decision === 'AWAITING_REVIEW' && (
                      <button
                        type="button"
                        onClick={() => handleConfirmAllocation(req.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirm Allocation
                      </button>
                    )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Confirmed Allocations */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
        <h3 className="text-sm font-bold text-slate-900">Confirmed Allocations ({allocations.length})</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {allocations.map((a) => {
            const need = aidNeeds.find((n) => n.id === a.aid_need_id)
            return (
              <div key={a.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-700">ALLOC-{a.id}</span>
                  <StatusBadge status={a.allocation_status} size="xs" />
                </div>
                <p className="font-bold text-slate-900">{need?.resource_name}</p>
                <p className="text-emerald-700 font-semibold">
                  Confirmed: {formatQuantity(a.confirmed_quantity, need?.unit)}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Create Aid Need Modal */}
      <Modal open={openCreate} onClose={() => setOpenCreate(false)} title="Create Aid Need & Send NGO Request">
        <form onSubmit={handleCreateNeed} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Affected Area</label>
              <select
                value={form.affectedAreaId}
                onChange={(e) => setForm((p) => ({ ...p, affectedAreaId: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              >
                {affectedAreas.map((a) => (
                  <option key={a.id} value={a.id}>{a.area_name} ({a.district})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              >
                {['CRITICAL', 'HIGH', 'MODERATE', 'LOW'].map((pr) => (
                  <option key={pr} value={pr}>{pr}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Resource Name *</label>
            <input
              type="text"
              required
              value={form.resourceName}
              onChange={(e) => setForm((p) => ({ ...p, resourceName: e.target.value }))}
              placeholder="e.g. Dry Ration Family Kits (7-Day)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Required Quantity *</label>
              <input
                type="number"
                min="1"
                required
                value={form.requiredQuantity}
                onChange={(e) => setForm((p) => ({ ...p, requiredQuantity: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Unit</label>
              <select
                value={form.unit}
                onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              >
                {RESOURCE_UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Route Request to Certified NGO</label>
            <select
              value={form.ngoId}
              onChange={(e) => setForm((p) => ({ ...p, ngoId: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            >
              {certifiedNgos.map((o) => (
                <option key={o.id} value={o.id}>{o.organization_name}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpenCreate(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer">Send Request</button>
          </div>
        </form>
      </Modal>

      {/* Revise Resource Request Modal */}
      <Modal
        open={Boolean(reviseTarget)}
        onClose={() => setReviseTarget(null)}
        title={`Send Revised Resource Request — NGO-REQ-${reviseTarget?.id || ''}`}
      >
        <form onSubmit={handleReviseSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Revised Quantity *</label>
            <input
              type="number"
              min="1"
              required
              value={revisedQty}
              onChange={(e) => setRevisedQty(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Revision Message to NGO *</label>
            <textarea
              rows={3}
              required
              value={revisedNote}
              onChange={(e) => setRevisedNote(e.target.value)}
              placeholder="Explain revised quantity or staggered pickup schedule..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReviseTarget(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer">Send Revised Request</button>
          </div>
        </form>
      </Modal>

      {/* Approach Another Certified NGO Modal */}
      <Modal
        open={Boolean(fallbackTarget)}
        onClose={() => setFallbackTarget(null)}
        title="Approach Another Certified NGO"
        subtitle={`Source remaining/unavailable quantities from NGO-REQ-${fallbackTarget?.id || ''}`}
      >
        <form onSubmit={handleFallbackSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Certified Partner NGO *</label>
            <select
              required
              value={fallbackNgoId}
              onChange={(e) => setFallbackNgoId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
            >
              {certifiedNgos.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.organization_name} ({o.registration_number})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Requested Quantity *</label>
            <input
              type="number"
              min="1"
              required
              value={fallbackQty}
              onChange={(e) => setFallbackQty(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Context Note</label>
            <textarea
              rows={2}
              value={fallbackNote}
              onChange={(e) => setFallbackNote(e.target.value)}
              placeholder="e.g. Primary NGO had partial stock; requesting remaining balance for urgent dispatch."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFallbackTarget(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer">Send Fallback Request</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
