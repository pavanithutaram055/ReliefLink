import { useState } from 'react'
import { CheckCircle2, ExternalLink, MessageSquare, Send, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../../components/common/StatusBadge'
import Modal from '../../components/common/Modal'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'
import { formatDateTime, formatQuantity } from '../../utils/formatters'

export default function NgoRequestsPage() {
  const { user } = useAuth()
  const {
    partnerOrganizations,
    ngoResourceRequests,
    ngoResourceRequestItems,
    ngoMessages,
    aidNeeds,
    affectedAreas,
    needReports,
    respondToNgoResourceRequest,
    addNgoMessage,
  } = usePreviewData()
  const { pushToast, addNotification } = useNotifications()

  const myOrg =
    partnerOrganizations.find((o) => o.user_id === user?.id) || partnerOrganizations[0]
  const myRequests = ngoResourceRequests.filter((r) => r.ngo_id === myOrg?.id)
  const eligibleReports = needReports.filter((r) =>
    ['VERIFIED', 'APPROVED', 'ONGOING', 'COMPLETED'].includes(r.report_status)
  )

  const [activeReq, setActiveReq] = useState(null)
  const [actionType, setActionType] = useState('ACCEPTED')
  const [offeredQty, setOfferedQty] = useState('')
  const [reason, setReason] = useState('')
  const [replyDrafts, setReplyDrafts] = useState({})

  function openAction(req, type) {
    const item = ngoResourceRequestItems.find((i) => i.request_id === req.id)
    setActiveReq(req)
    setActionType(type)
    setOfferedQty(item?.requested_quantity ?? '')
    setReason('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!activeReq) return
    const needsReason = actionType === 'REJECTED' || actionType === 'PARTIALLY_ACCEPTED'
    if (needsReason && !reason.trim()) return

    respondToNgoResourceRequest({
      requestId: activeReq.id,
      responseStatus: actionType,
      offeredQuantity: actionType === 'REJECTED' ? 0 : Number(offeredQty),
      rejectionReason: reason,
      ngoUser: user,
    })

    addNgoMessage({
      ngoRequestId: activeReq.id,
      sender: user,
      messageType: actionType,
      message:
        actionType === 'REJECTED'
          ? `Rejected request: ${reason.trim()}`
          : actionType === 'PARTIALLY_ACCEPTED'
            ? `Partially accepted (${offeredQty} units offered). Reason: ${reason.trim()}`
            : `Accepted full request (${offeredQty} units ready for pickup). ${reason.trim()}`,
    })

    addNotification({
      target_roles: ['COORDINATOR', 'ADMIN'],
      type: actionType === 'PARTIALLY_ACCEPTED' ? 'NGO_PARTIAL_ACCEPTANCE' : 'NGO_DECISION',
      title: `${myOrg?.organization_name} ${actionType.replace('_', ' ')} Request #${activeReq.id}`,
      message:
        actionType === 'REJECTED'
          ? `Reason: ${reason.trim()}`
          : actionType === 'PARTIALLY_ACCEPTED'
            ? `Offered ${offeredQty} units. Reason: ${reason.trim()}`
            : `Full quantity (${offeredQty}) accepted and ready for coordinator allocation.`,
      sender_name: user.full_name,
      sender_role: 'NGO',
      related_request_id: activeReq.id,
      related_report_code: `NGO-REQ-${activeReq.id}`,
      link: '/coordinator/ngo-coordination',
    })

    pushToast({
      title: `Request ${actionType.replace('_', ' ')} (Preview)`,
      message: 'Response & conversation log sent to Field Controller.',
      variant: actionType === 'REJECTED' ? 'warning' : 'success',
    })
    setActiveReq(null)
  }

  function handleThreadReply(e, reqId) {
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
      target_roles: ['COORDINATOR'],
      type: 'NGO_MESSAGE',
      title: `NGO Message on Resource Request #${reqId}`,
      message: text,
      sender_name: user.full_name,
      sender_role: 'NGO',
      related_request_id: reqId,
      related_report_code: `NGO-REQ-${reqId}`,
      link: '/coordinator/ngo-coordination',
    })
    pushToast({
      title: 'Reply Sent to Field Controller',
      message: `Added message to NGO-REQ-${reqId} conversation.`,
      variant: 'success',
    })
    setReplyDrafts((prev) => ({ ...prev, [reqId]: '' }))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Assistance &amp; Resource Allocation Requests
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Respond to Field Controller <code className="font-mono">ngo_resource_requests</code> with full two-way conversation history and mandatory reasons for partial/rejected offers.
          </p>
        </div>
        <BackendPendingBadge endpoint="PATCH /api/resources/ngo-requests/{id}/respond" />
      </div>

      {/* Incoming NGO Resource Requests with Two-Way Thread */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900">
          Direct Coordinator Requests to {myOrg?.organization_name} ({myRequests.length})
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {myRequests.map((req) => {
            const need = aidNeeds.find((n) => n.id === req.aid_need_id)
            const area = affectedAreas.find((a) => a.id === need?.affected_area_id)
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
                      NGO-REQ-{req.id}
                    </span>
                    <p className="text-sm font-bold text-slate-900">{need?.resource_name}</p>
                    <p className="text-xs text-slate-500">
                      {area?.area_name}, {area?.district} • Priority: <strong>{need?.priority}</strong>
                    </p>
                  </div>
                  <StatusBadge status={req.response_status} size="xs" />
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
                  <div>
                    <p className="text-slate-500">Requested</p>
                    <p className="font-bold text-slate-900">
                      {formatQuantity(item?.requested_quantity ?? need?.required_quantity, need?.unit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Offered</p>
                    <p className="font-bold text-emerald-700">
                      {formatQuantity(item?.offered_quantity ?? 0, need?.unit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Controller</p>
                    <StatusBadge status={req.coordinator_decision} size="xs" />
                  </div>
                </div>

                {req.rejection_reason && (
                  <p className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-900">
                    <strong>NGO Note / Reason:</strong> {req.rejection_reason}
                  </p>
                )}

                {/* Two-Way NGO <-> Field Controller Conversation */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-2.5">
                  <p className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5 text-indigo-600" />
                    Conversation with Field Controller ({thread.length})
                  </p>
                  {thread.length > 0 && (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {thread.map((m) => (
                        <div
                          key={m.id}
                          className={`rounded-lg border p-2 text-[11px] ${
                            m.sender_role === 'NGO'
                              ? 'border-indigo-200 bg-indigo-50/50 ml-3'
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
                  <form onSubmit={(e) => handleThreadReply(e, req.id)} className="flex gap-1.5">
                    <input
                      type="text"
                      value={replyDrafts[req.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [req.id]: e.target.value }))
                      }
                      placeholder="Reply or ask Field Controller for clarification..."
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

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-slate-400">
                    Requested {formatDateTime(req.requested_at)}
                  </span>
                  {req.response_status === 'PENDING' && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openAction(req, 'REJECTED')}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => openAction(req, 'PARTIALLY_ACCEPTED')}
                        className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                      >
                        Partial Offer
                      </button>
                      <button
                        type="button"
                        onClick={() => openAction(req, 'ACCEPTED')}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Accept Full
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Verified / Eligible Field Need Reports */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900">
          Verified Field Requests Eligible for NGO Support ({eligibleReports.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {eligibleReports.map((rep) => (
            <div key={rep.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-slate-900">{rep.report_code}</span>
                <StatusBadge status={rep.report_status} size="xs" />
              </div>
              <p className="font-semibold text-slate-800">
                {rep.estimated_families} affected families • {rep.address}
              </p>
              <p className="text-slate-600 line-clamp-2">{rep.description}</p>
              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-slate-400">
                  Private beneficiary contact masked per authorization policy
                </span>
                <Link
                  to={`/requests/${rep.id}`}
                  className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                >
                  View Verification <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Respond Modal (Mandatory reason for both PARTIALLY_ACCEPTED and REJECTED) */}
      <Modal
        open={Boolean(activeReq)}
        onClose={() => setActiveReq(null)}
        title={`Respond to Resource Request #${activeReq?.id || ''} (${actionType.replace('_', ' ')})`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {actionType !== 'REJECTED' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Quantity Offered (<code className="font-mono">ngo_resource_request_items.offered_quantity</code>)
              </label>
              <input
                type="number"
                min="1"
                required
                value={offeredQty}
                onChange={(e) => setOfferedQty(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {actionType === 'REJECTED'
                ? 'Mandatory Rejection Reason'
                : actionType === 'PARTIALLY_ACCEPTED'
                  ? 'Mandatory Reason for Partial Acceptance'
                  : 'Optional Dispatch / Pickup Note'}{' '}
              {(actionType === 'REJECTED' || actionType === 'PARTIALLY_ACCEPTED') && (
                <span className="text-rose-500">*</span>
              )}
            </label>
            <textarea
              rows={3}
              required={actionType === 'REJECTED' || actionType === 'PARTIALLY_ACCEPTED'}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                actionType === 'PARTIALLY_ACCEPTED'
                  ? 'Explain available warehouse stock and when remaining units can be supplied...'
                  : 'Explain why this request cannot be fulfilled so the Field Controller can approach another certified NGO...'
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setActiveReq(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer ${
                actionType === 'REJECTED'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              Confirm {actionType.replace('_', ' ')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
