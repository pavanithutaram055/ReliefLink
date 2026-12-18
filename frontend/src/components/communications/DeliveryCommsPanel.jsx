import { useState } from 'react'
import { Camera, MessageCircle, Send } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../common/StatusBadge'
import { formatDateTime } from '../../utils/formatters'
import {
  COORDINATOR_INSTRUCTION_TYPES,
  DELIVERY_UPDATE_TYPES,
  ROLES,
} from '../../utils/constants'

/**
 * Two-Way Delivery Comms Panel (Field Controller <-> Volunteer during delivery)
 * Supports delivery instructions, emergency updates, progress updates, delays,
 * backup resource requests, inaccessible location alerts, photo sharing, and handover confirmation.
 */
export default function DeliveryCommsPanel({ task }) {
  const { user } = useAuth()
  const { deliveryMessages, addDeliveryMessage } = usePreviewData()
  const { addNotification, pushToast } = useNotifications()

  const isCoordinator = user?.role === ROLES.COORDINATOR
  const typeOptions = isCoordinator
    ? COORDINATOR_INSTRUCTION_TYPES
    : DELIVERY_UPDATE_TYPES

  const [msgType, setMsgType] = useState(typeOptions[0].value)
  const [text, setText] = useState('')
  const [photoName, setPhotoName] = useState('')

  const thread = deliveryMessages.filter((m) => m.dispatch_task_id === task.id)

  function handleSend(e) {
    e.preventDefault()
    if (!text.trim()) return

    addDeliveryMessage({
      dispatchTaskId: task.id,
      sender: user,
      messageType: msgType,
      message: text.trim(),
      attachment: photoName.trim() || null,
    })

    const isCriticalAlert = [
      'DELAY_OR_DIFFICULTY',
      'REQUEST_RESOURCES',
      'LOCATION_INACCESSIBLE',
    ].includes(msgType)

    addNotification({
      target_roles: isCoordinator
        ? ['VOLUNTEER']
        : isCriticalAlert
          ? ['COORDINATOR', 'ADMIN']
          : ['COORDINATOR'],
      type: msgType,
      title: isCoordinator
        ? `Delivery Instruction on Task #${task.id}`
        : `Volunteer ${msgType.replace(/_/g, ' ')} on Task #${task.id}`,
      message: text.trim(),
      sender_name: user.full_name,
      sender_role: user.role,
      related_request_id: null,
      related_report_code: `TASK-${task.id}`,
      link: isCoordinator ? '/volunteer/tasks' : '/coordinator/dispatch',
    })

    pushToast({
      title: isCoordinator ? 'Delivery Instruction Sent' : 'Field Update Dispatched',
      message: `Logged on Task #${task.id} and notified ${isCoordinator ? 'Volunteer' : 'Field Controller'}${isCriticalAlert ? ' & Admin' : ''}.`,
      variant: isCriticalAlert ? 'warning' : 'success',
    })

    setText('')
    setPhotoName('')
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
          <MessageCircle className="h-3.5 w-3.5 text-sky-600" />
          Live Delivery Instructions &amp; Field Updates ({thread.length})
        </span>
      </div>

      {thread.length > 0 && (
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {thread.map((m) => (
            <div
              key={m.id}
              className={`rounded-lg border p-2.5 text-[11px] space-y-1 ${
                ['LOCATION_INACCESSIBLE', 'DELAY_OR_DIFFICULTY', 'EMERGENCY_UPDATE', 'CORRECTION_REQUESTED'].includes(
                  m.message_type
                )
                  ? 'border-rose-200 bg-rose-50/70'
                  : m.sender_role === 'COORDINATOR'
                    ? 'border-sky-200 bg-sky-50/60'
                    : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-900">{m.sender_name}</span>
                  <span className="text-[10px] font-semibold text-slate-500">({m.sender_role})</span>
                  <StatusBadge status={m.message_type} size="xs" />
                </div>
                <span className="text-[10px] text-slate-400">{formatDateTime(m.created_at)}</span>
              </div>
              <p className="text-slate-700 leading-relaxed">{m.message}</p>
              {m.attachment && (
                <p className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-700">
                  <Camera className="h-3 w-3" /> Attached: {m.attachment}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSend} className="space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select
            value={msgType}
            onChange={(e) => setMsgType(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700"
          >
            {typeOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {!isCoordinator && msgType === 'SHARE_PHOTO' && (
            <input
              type="text"
              value={photoName}
              onChange={(e) => setPhotoName(e.target.value)}
              placeholder="Photo file name (e.g. ward3_drop.jpg)"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px]"
            />
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            required
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              isCoordinator
                ? 'Send route guidance, priority shift, or emergency advisory...'
                : 'Report progress, delay, blocked road, or request backup resources...'
            }
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <Send className="h-3 w-3" /> Send
          </button>
        </div>
      </form>
    </div>
  )
}
