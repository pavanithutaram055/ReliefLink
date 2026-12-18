import { useState } from 'react'
import { AlertCircle, Camera, CheckCircle2, Truck, XCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../../components/common/StatusBadge'
import Modal from '../../components/common/Modal'
import FileUploadZone from '../../components/common/FileUploadZone'
import EmptyState from '../../components/common/EmptyState'
import DeliveryCommsPanel from '../../components/communications/DeliveryCommsPanel'
import { formatDateTime } from '../../utils/formatters'

export default function VolunteerTasksPage() {
  const { user } = useAuth()
  const {
    volunteerProfiles,
    dispatchTasks,
    deliveryProofs,
    respondToDispatchTask,
    submitDeliveryProof,
  } = usePreviewData()
  const { pushToast, addNotification } = useNotifications()

  const myProfile =
    volunteerProfiles.find((v) => v.user_id === user?.id) || volunteerProfiles[0]
  const myTasks = dispatchTasks.filter((t) => t.volunteer_id === myProfile?.id)

  const [declineTask, setDeclineTask] = useState(null)
  const [declineReason, setDeclineReason] = useState('')

  const [proofTask, setProofTask] = useState(null)
  const [proofFile, setProofFile] = useState(null)
  const [qtyDelivered, setQtyDelivered] = useState('')
  const [ackDetails, setAckDetails] = useState('')

  function handleAccept(task) {
    respondToDispatchTask({
      taskId: task.id,
      volunteerProfileId: myProfile.id,
      volunteerName: user.full_name,
      accept: true,
    })
    addNotification({
      target_roles: ['COORDINATOR', 'NGO'],
      type: 'TASK_ACCEPTED',
      title: `Volunteer Accepted Assignment — TASK-${task.id}`,
      message: `${user.full_name} accepted delivery to ${task.destination} and is IN_TRANSIT.`,
      sender_name: user.full_name,
      sender_role: 'VOLUNTEER',
      related_report_code: `TASK-${task.id}`,
      link: '/coordinator/dispatch',
    })
    pushToast({
      title: `Task #${task.id} Accepted`,
      message: 'Status updated to IN_TRANSIT. Use the live updates box for progress or issues.',
      variant: 'success',
    })
  }

  function handleDeclineSubmit(e) {
    e.preventDefault()
    if (!declineTask || !declineReason.trim()) return
    respondToDispatchTask({
      taskId: declineTask.id,
      volunteerProfileId: myProfile.id,
      volunteerName: user.full_name,
      accept: false,
      declineReason,
    })
    addNotification({
      target_roles: ['COORDINATOR', 'ADMIN'],
      type: 'TASK_DECLINED',
      title: `Task #${declineTask.id} Declined — Reassignment Required`,
      message: `${user.full_name}: ${declineReason}`,
      sender_name: user.full_name,
      sender_role: 'VOLUNTEER',
      related_report_code: `TASK-${declineTask.id}`,
      link: '/coordinator/dispatch',
    })
    pushToast({
      title: `Task #${declineTask.id} Declined`,
      message: 'Returned to Field Controller reassignment queue with your reason.',
      variant: 'warning',
    })
    setDeclineTask(null)
    setDeclineReason('')
  }

  function handleProofSubmit(e) {
    e.preventDefault()
    if (!proofTask || !qtyDelivered || !ackDetails.trim()) return
    submitDeliveryProof({
      taskId: proofTask.id,
      file: proofFile,
      fileName: proofFile?.name || 'handover_proof.jpg',
      quantityDelivered: qtyDelivered,
      acknowledgementDetails: ackDetails,
      volunteerName: user.full_name,
    })
    addNotification({
      target_roles: ['COORDINATOR', 'NGO', 'ADMIN'],
      type: 'DELIVERY_PROOF',
      title: `Delivery Proof Submitted for TASK-${proofTask.id}`,
      message: `${user.full_name} delivered ${qtyDelivered} units at ${proofTask.destination}.`,
      sender_name: user.full_name,
      sender_role: 'VOLUNTEER',
      related_report_code: `TASK-${proofTask.id}`,
      link: '/coordinator/dispatch',
    })
    pushToast({
      title: 'Delivery Proof Uploaded (Preview)',
      message: 'Submitted to delivery_proofs for Field Controller verification.',
      variant: 'success',
    })
    setProofTask(null)
    setProofFile(null)
    setQtyDelivered('')
    setAckDetails('')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          My Dispatch Assignments, Field Updates &amp; Delivery Proofs
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Accept or decline assignments with reason, exchange live delivery updates/delays/inaccessible-road alerts with the Field Controller, and submit handover proofs.
        </p>
      </div>

      {myTasks.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No active dispatch tasks assigned"
          description="Keep your availability set to AVAILABLE so Field Controllers can assign relief pickups."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {myTasks.map((task) => {
            const proofs = deliveryProofs.filter((p) => p.dispatch_task_id === task.id)
            const hasCorrection = proofs.some(
              (p) => p.verification_status === 'CORRECTION_REQUESTED'
            )

            return (
              <div
                key={task.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-slate-500">
                        TASK-{task.id} • Plan #{task.delivery_plan_id}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                        {task.cargo_summary || 'Relief Delivery'}
                      </h3>
                    </div>
                    <StatusBadge status={task.task_status} size="xs" />
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
                    <p><strong>Pickup:</strong> {task.pickup_location}</p>
                    <p><strong>Destination:</strong> {task.destination}</p>
                    <p className="text-[11px] text-slate-400">
                      Assigned: {formatDateTime(task.assigned_at)}
                    </p>
                  </div>

                  {hasCorrection && (
                    <div className="rounded-xl border border-orange-300 bg-orange-50 p-3 text-xs text-orange-950 flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-orange-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Delivery Proof Correction Requested:</strong> See Field Controller notes below and upload a corrected handover proof.
                      </span>
                    </div>
                  )}

                  {proofs.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-600">Uploaded Delivery Proofs</p>
                      {proofs.map((p) => (
                        <div key={p.id} className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-2.5 text-[11px]">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-800">Qty: {p.quantity_delivered}</span>
                            <StatusBadge status={p.verification_status} size="xs" />
                          </div>
                          <p className="text-slate-600 mt-0.5">{p.acknowledgement_details}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Two-Way Delivery Field Updates & Instructions */}
                  <DeliveryCommsPanel task={task} />
                </div>

                <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
                  {task.task_status === 'OFFERED' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setDeclineTask(task)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Decline with Reason
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAccept(task)}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Accept Assignment
                      </button>
                    </>
                  )}

                  {['ACCEPTED', 'IN_TRANSIT'].includes(task.task_status) && (
                    <button
                      type="button"
                      onClick={() => setProofTask(task)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      {hasCorrection ? 'Upload Corrected Proof' : 'Upload Delivery Proof'}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Decline Modal */}
      <Modal
        open={Boolean(declineTask)}
        onClose={() => setDeclineTask(null)}
        title={`Decline Dispatch Task #${declineTask?.id || ''}`}
        subtitle="Recorded in dispatch_assignments.decline_reason so the Field Controller can immediately reassign."
      >
        <form onSubmit={handleDeclineSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Reason for Declining <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder="e.g. Route submerged for my vehicle type; currently occupied with another emergency..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDeclineTask(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer">Submit Decline</button>
          </div>
        </form>
      </Modal>

      {/* Delivery Proof Upload Modal */}
      <Modal
        open={Boolean(proofTask)}
        onClose={() => setProofTask(null)}
        title={`Upload Delivery Proof — Task #${proofTask?.id || ''}`}
        subtitle={proofTask?.destination}
      >
        <form onSubmit={handleProofSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Total Quantity Delivered <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              required
              value={qtyDelivered}
              onChange={(e) => setQtyDelivered(e.target.value)}
              placeholder="e.g. 140"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Recipient Acknowledgement &amp; Handover Details <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={ackDetails}
              onChange={(e) => setAckDetails(e.target.value)}
              placeholder="Camp officer / village head name, signed roster reference, any shortfall notes..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <FileUploadZone
            label="Handover Photo / Signed Receipt (delivery_proofs.image_path)"
            selectedFile={proofFile}
            onFileSelect={setProofFile}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setProofTask(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer">Submit Proof for Verification</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
