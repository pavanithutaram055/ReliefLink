import { useState } from 'react'
import { CheckCircle2, HelpCircle, MessageSquare, Send } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../common/StatusBadge'
import BackendPendingBadge from '../common/BackendPendingBadge'
import { formatDateTime } from '../../utils/formatters'
import { ROLES } from '../../utils/constants'

/**
 * Two-Way Request Conversation Panel (General User / Volunteer <-> Field Controller / Admin)
 * Supports:
 * - Chronological message thread
 * - Field Controller requesting additional info (INFO_REQUESTED) or marking COMPLETED
 * - General User / Volunteer replying to clarification & updating request details inline
 */
export default function RequestConversationPanel({ report, reporter }) {
  const { user } = useAuth()
  const {
    reportMessages,
    addReportMessage,
    submitReportVerification,
    replyAndUpdateReport,
    completeNeedReport,
  } = usePreviewData()
  const { addNotification, pushToast } = useNotifications()

  const thread = reportMessages.filter((m) => m.report_id === report.id)

  const [messageText, setMessageText] = useState('')
  const [coordinatorMode, setCoordinatorMode] = useState('MESSAGE') // MESSAGE | INFO_REQUESTED | COMPLETED
  const [includeRequestUpdate, setIncludeRequestUpdate] = useState(
    report.report_status === 'INFO_REQUESTED'
  )
  const [updatedFamilies, setUpdatedFamilies] = useState(String(report.estimated_families || ''))
  const [updatedAddress, setUpdatedAddress] = useState(report.address || '')
  const [updatedDescription, setUpdatedDescription] = useState(report.description || '')

  const isCoordinator = user?.role === ROLES.COORDINATOR
  const isReporterRole = user?.role === ROLES.USER || user?.role === ROLES.VOLUNTEER
  const needsClarification = report.report_status === 'INFO_REQUESTED'

  function handleSend(e) {
    e.preventDefault()
    if (!messageText.trim()) return

    if (isCoordinator && coordinatorMode === 'INFO_REQUESTED') {
      submitReportVerification({
        reportId: report.id,
        coordinator: user,
        decision: 'INFO_REQUESTED',
        remarks: messageText.trim(),
      })
      addNotification({
        target_roles: [reporter?.role || 'USER', 'VOLUNTEER'],
        type: 'INFO_REQUESTED',
        title: `Additional Information Requested on ${report.report_code}`,
        message: messageText.trim(),
        sender_name: user.full_name,
        sender_role: user.role,
        related_request_id: report.id,
        related_report_code: report.report_code,
        link: `/requests/${report.id}`,
      })
      pushToast({
        title: 'Clarification Requested',
        message: `Reporter notified to reply and update ${report.report_code}.`,
        variant: 'warning',
      })
    } else if (isCoordinator && coordinatorMode === 'COMPLETED') {
      completeNeedReport({
        reportId: report.id,
        actor: user,
        remarks: messageText.trim(),
      })
      addNotification({
        target_roles: [reporter?.role || 'USER', 'VOLUNTEER', 'NGO', 'ADMIN'],
        type: 'REQUEST_COMPLETED',
        title: `Request ${report.report_code} Successfully Completed`,
        message: messageText.trim(),
        sender_name: user.full_name,
        sender_role: user.role,
        related_request_id: report.id,
        related_report_code: report.report_code,
        link: `/requests/${report.id}`,
      })
      pushToast({
        title: `Request ${report.report_code} Completed`,
        message: 'Completion notification dispatched to reporter and oversight roles.',
        variant: 'success',
      })
    } else if (isReporterRole && (needsClarification || includeRequestUpdate)) {
      replyAndUpdateReport({
        reportId: report.id,
        sender: user,
        replyMessage: messageText.trim(),
        updatedDescription: includeRequestUpdate ? updatedDescription : null,
        updatedFamilies: includeRequestUpdate ? updatedFamilies : null,
        updatedAddress: includeRequestUpdate ? updatedAddress : null,
      })
      addNotification({
        target_roles: ['COORDINATOR', 'ADMIN'],
        type: 'REPORTER_REPLY',
        title: `${user.role} Replied & Updated ${report.report_code}`,
        message: messageText.trim(),
        sender_name: user.full_name,
        sender_role: user.role,
        related_request_id: report.id,
        related_report_code: report.report_code,
        link: `/requests/${report.id}`,
      })
      pushToast({
        title: 'Reply & Request Update Sent',
        message: 'Field Controller has been notified with your updated information.',
        variant: 'success',
      })
    } else {
      addReportMessage({
        reportId: report.id,
        sender: user,
        message: messageText.trim(),
        messageType: 'MESSAGE',
      })
      const targets =
        user.role === ROLES.COORDINATOR
          ? [reporter?.role || 'USER', 'VOLUNTEER']
          : ['COORDINATOR', 'ADMIN']
      addNotification({
        target_roles: targets,
        type: 'THREAD_MESSAGE',
        title: `New Message on ${report.report_code}`,
        message: messageText.trim(),
        sender_name: user.full_name,
        sender_role: user.role,
        related_request_id: report.id,
        related_report_code: report.report_code,
        link: `/requests/${report.id}`,
      })
      pushToast({
        title: 'Message Sent',
        message: `Posted to ${report.report_code} communication thread.`,
        variant: 'success',
      })
    }

    setMessageText('')
    setCoordinatorMode('MESSAGE')
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900">
            Two-Way Request Communication Thread ({thread.length})
          </h3>
        </div>
        <BackendPendingBadge
          label="Two-Way API Ready"
          endpoint={`POST /api/need-reports/${report.id}/messages`}
        />
      </div>

      {/* Clarification Banner for Reporter */}
      {needsClarification && isReporterRole && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
          <HelpCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Action Needed: Field Controller Requested Additional Information</p>
            <p className="mt-0.5">
              Please reply below and optionally update the affected family count, address, or description. Your response will immediately alert the Field Controller.
            </p>
          </div>
        </div>
      )}

      {/* Conversation History */}
      <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
        {thread.length === 0 ? (
          <p className="text-xs text-slate-500 italic py-4 text-center">
            No direct messages exchanged on this request yet.
          </p>
        ) : (
          thread.map((msg) => {
            const isMine = msg.sender_id === user?.id
            return (
              <div
                key={msg.id}
                className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
                  msg.message_type === 'CLARIFICATION_REQUEST'
                    ? 'border-amber-300 bg-amber-50/70'
                    : msg.message_type === 'COMPLETED'
                      ? 'border-emerald-300 bg-emerald-50/70'
                      : isMine
                        ? 'border-emerald-200 bg-emerald-50/40 ml-4'
                        : 'border-slate-200 bg-slate-50 mr-4'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-slate-900">{msg.sender_name}</span>
                    <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                      {msg.sender_role}
                    </span>
                    <StatusBadge status={msg.message_type} size="xs" />
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {formatDateTime(msg.created_at)}
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed">{msg.message}</p>
              </div>
            )
          })
        )}
      </div>

      {/* Composer */}
      <form onSubmit={handleSend} className="space-y-3 border-t border-slate-100 pt-3">
        {isCoordinator && (
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'MESSAGE', label: 'Send Reply / Update' },
              { id: 'INFO_REQUESTED', label: 'Request Additional Info' },
              { id: 'COMPLETED', label: 'Mark Request Completed' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCoordinatorMode(opt.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  coordinatorMode === opt.id
                    ? opt.id === 'INFO_REQUESTED'
                      ? 'bg-amber-600 text-white'
                      : opt.id === 'COMPLETED'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {isReporterRole && (
          <div className="space-y-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeRequestUpdate}
                onChange={(e) => setIncludeRequestUpdate(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-emerald-600"
              />
              Also update request details (families, address, or description) with my reply
            </label>

            {includeRequestUpdate && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Estimated Families
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={updatedFamilies}
                    onChange={(e) => setUpdatedFamilies(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Updated Address / Staging Point
                  </label>
                  <input
                    type="text"
                    value={updatedAddress}
                    onChange={(e) => setUpdatedAddress(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Updated Description / Additional Requirements
                  </label>
                  <textarea
                    rows={2}
                    value={updatedDescription}
                    onChange={(e) => setUpdatedDescription(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            required
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder={
              isCoordinator && coordinatorMode === 'INFO_REQUESTED'
                ? 'Specify exact clarification or additional evidence needed from reporter...'
                : isCoordinator && coordinatorMode === 'COMPLETED'
                  ? 'Final completion summary for citizen/volunteer confirmation...'
                  : 'Write your reply or operational update...'
            }
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 transition cursor-pointer shrink-0"
          >
            {coordinatorMode === 'COMPLETED' ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            {coordinatorMode === 'INFO_REQUESTED'
              ? 'Request Info'
              : coordinatorMode === 'COMPLETED'
                ? 'Complete Request'
                : 'Send Reply'}
          </button>
        </div>
      </form>
    </div>
  )
}
