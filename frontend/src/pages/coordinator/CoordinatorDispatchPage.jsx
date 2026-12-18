import { useState } from 'react'
import { CheckCircle2, Plus, RefreshCw, Truck, Users, XCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import StatusBadge from '../../components/common/StatusBadge'
import Modal from '../../components/common/Modal'
import DataTable from '../../components/tables/DataTable'
import DeliveryCommsPanel from '../../components/communications/DeliveryCommsPanel'
import { formatDateTime } from '../../utils/formatters'

export default function CoordinatorDispatchPage() {
  const { user } = useAuth()
  const {
    users,
    volunteerProfiles,
    deliveryPlans,
    dispatchTasks,
    dispatchAssignments,
    deliveryProofs,
    affectedAreas,
    assignVolunteerToTask,
    createDispatchTask,
    verifyDeliveryProof,
    requestDeliveryProofCorrection,
  } = usePreviewData()
  const { pushToast, addNotification } = useNotifications()

  const [reassignTask, setReassignTask] = useState(null)
  const [selectedVolId, setSelectedVolId] = useState('')
  const [openCreate, setOpenCreate] = useState(false)
  const [correctionProof, setCorrectionProof] = useState(null)
  const [correctionNote, setCorrectionNote] = useState('')
  const [newTask, setNewTask] = useState({
    deliveryPlanId: deliveryPlans[0]?.id || 1,
    volunteerProfileId: volunteerProfiles.find((v) => v.availability === 'AVAILABLE')?.id || '',
    pickupLocation: '',
    destination: '',
    cargoSummary: '',
  })

  const volunteersEnriched = volunteerProfiles.map((vp) => {
    const u = users.find((x) => x.id === vp.user_id)
    return {
      ...vp,
      full_name: u?.full_name || `Volunteer #${vp.id}`,
      phone: u?.phone || '—',
      account_status: u?.account_status || 'PENDING',
    }
  })

  const availableVolunteers = volunteersEnriched.filter(
    (v) => v.account_status === 'VERIFIED' && v.availability === 'AVAILABLE'
  )

  function openReassign(task) {
    setReassignTask(task)
    setSelectedVolId(availableVolunteers[0]?.id || '')
  }

  function handleReassignSubmit(e) {
    e.preventDefault()
    if (!reassignTask || !selectedVolId) return
    assignVolunteerToTask({
      taskId: reassignTask.id,
      volunteerProfileId: Number(selectedVolId),
      coordinator: user,
    })
    addNotification({
      target_roles: ['VOLUNTEER'],
      type: 'TASK_OFFERED',
      title: `Dispatch Assignment Received — TASK-${reassignTask.id}`,
      message: `Pickup: ${reassignTask.pickup_location} → ${reassignTask.destination}`,
      sender_name: user.full_name,
      sender_role: user.role,
      related_report_code: `TASK-${reassignTask.id}`,
      link: '/volunteer/tasks',
    })
    pushToast({
      title: 'Volunteer Assigned / Reassigned (Preview)',
      message: `Task #${reassignTask.id} offered to selected available volunteer.`,
      variant: 'success',
    })
    setReassignTask(null)
  }

  function handleCreateTask(e) {
    e.preventDefault()
    if (!newTask.pickupLocation.trim() || !newTask.destination.trim()) return
    createDispatchTask({ ...newTask, coordinator: user })
    addNotification({
      target_roles: ['VOLUNTEER'],
      type: 'TASK_OFFERED',
      title: 'New Dispatch Assignment Received',
      message: `${newTask.cargoSummary || 'Relief shipment'}: ${newTask.pickupLocation} → ${newTask.destination}`,
      sender_name: user.full_name,
      sender_role: user.role,
      related_report_code: `PLAN-${newTask.deliveryPlanId}`,
      link: '/volunteer/tasks',
    })
    pushToast({
      title: 'Dispatch Task Created (Preview)',
      message: `New task added under Delivery Plan #${newTask.deliveryPlanId}.`,
      variant: 'success',
    })
    setNewTask((p) => ({ ...p, pickupLocation: '', destination: '', cargoSummary: '' }))
    setOpenCreate(false)
  }

  function handleProofDecision(proofId, decision) {
    verifyDeliveryProof({ proofId, decision, coordinator: user })
    addNotification({
      target_roles: ['VOLUNTEER', 'NGO', 'USER', 'ADMIN'],
      type: 'DELIVERY_VERIFIED',
      title: `Delivery Proof #${proofId} Marked ${decision}`,
      message: `Field Controller (${user.full_name}) marked handover proof #${proofId} as ${decision}.`,
      sender_name: user.full_name,
      sender_role: user.role,
      related_report_code: `PROOF-${proofId}`,
      link: '/volunteer/tasks',
    })
    pushToast({
      title: `Delivery Proof ${decision} (Preview)`,
      message: `Updated delivery_proofs#${proofId} verification_status and notified Volunteer.`,
      variant: decision === 'VERIFIED' ? 'success' : 'warning',
    })
  }

  function handleCorrectionSubmit(e) {
    e.preventDefault()
    if (!correctionProof || !correctionNote.trim()) return
    requestDeliveryProofCorrection({
      proofId: correctionProof.id,
      coordinator: user,
      correctionNotes: correctionNote.trim(),
    })
    addNotification({
      target_roles: ['VOLUNTEER'],
      type: 'PROOF_CORRECTION_REQUESTED',
      title: `Correction Requested on Delivery Proof #${correctionProof.id}`,
      message: correctionNote.trim(),
      sender_name: user.full_name,
      sender_role: user.role,
      related_report_code: `TASK-${correctionProof.dispatch_task_id}`,
      link: '/volunteer/tasks',
    })
    pushToast({
      title: 'Proof Correction Requested',
      message: `Volunteer notified to re-upload corrected handover evidence for Task #${correctionProof.dispatch_task_id}.`,
      variant: 'warning',
    })
    setCorrectionProof(null)
    setCorrectionNote('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Volunteer Fleet, Dispatch &amp; Two-Way Delivery Control
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor all volunteers, assign/reassign <code className="font-mono">dispatch_tasks</code>, send live delivery instructions, and verify or request corrections on <code className="font-mono">delivery_proofs</code>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpenCreate(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Dispatch Task
        </button>
      </div>

      {/* Dispatch Tasks & Live Two-Way Delivery Communication */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Truck className="h-4 w-4 text-emerald-600" />
          Active Dispatch Tasks, Reassignment &amp; Live Instructions ({dispatchTasks.length})
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {dispatchTasks.map((task) => {
            const assignedVol = volunteersEnriched.find((v) => v.id === task.volunteer_id)
            const lastDecline = dispatchAssignments.find(
              (a) => a.dispatch_task_id === task.id && a.assignment_status === 'DECLINED'
            )
            const plan = deliveryPlans.find((p) => p.id === task.delivery_plan_id)
            const area = affectedAreas.find((a) => a.id === plan?.affected_area_id)
            const needsReassign = task.task_status === 'DECLINED' || !task.volunteer_id

            return (
              <div
                key={task.id}
                className={`rounded-2xl border bg-white p-5 shadow-xs space-y-3 ${
                  needsReassign ? 'border-rose-300 ring-1 ring-rose-200' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-slate-500">
                      TASK-{task.id} • Plan #{task.delivery_plan_id} ({area?.area_name})
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                      {task.cargo_summary || 'Relief Shipment'}
                    </h3>
                  </div>
                  <StatusBadge status={task.task_status} size="xs" />
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
                  <p><strong>Pickup:</strong> {task.pickup_location}</p>
                  <p><strong>Destination:</strong> {task.destination}</p>
                  <p>
                    <strong>Assigned Volunteer:</strong>{' '}
                    {assignedVol ? (
                      <span className="font-semibold text-emerald-800">
                        {assignedVol.full_name} ({assignedVol.vehicle_type})
                      </span>
                    ) : (
                      <span className="font-bold text-rose-700">Unassigned — Needs Reassignment</span>
                    )}
                  </p>
                </div>

                {lastDecline && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-900">
                    <strong>Previous Volunteer Declined:</strong> {lastDecline.decline_reason}
                  </div>
                )}

                {/* Two-Way Delivery Instructions & Volunteer Field Updates */}
                <DeliveryCommsPanel task={task} />

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-400">
                    Updated {formatDateTime(task.assigned_at)}
                  </span>
                  {task.task_status !== 'VERIFIED' && (
                    <button
                      type="button"
                      onClick={() => openReassign(task)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        needsReassign
                          ? 'bg-rose-600 text-white hover:bg-rose-700'
                          : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      {needsReassign ? 'Reassign Available Volunteer' : 'Reassign'}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Delivery Proof Verification Queue */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900">
          Submitted Delivery Proofs (<code className="font-mono text-xs">delivery_proofs</code>)
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {deliveryProofs.map((proof) => {
            const task = dispatchTasks.find((t) => t.id === proof.dispatch_task_id)
            return (
              <div key={proof.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-slate-800">
                    PROOF-{proof.id} (Task #{proof.dispatch_task_id})
                  </span>
                  <StatusBadge status={proof.verification_status} size="xs" />
                </div>
                <p className="font-semibold text-slate-900">
                  Quantity Delivered: {proof.quantity_delivered} • Destination: {task?.destination}
                </p>
                <p className="text-slate-600">{proof.acknowledgement_details}</p>
                <p className="font-mono text-[11px] text-slate-500">Evidence File: {proof.image_path}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-400">
                    Delivered: {formatDateTime(proof.delivered_at)}
                  </span>
                  {proof.verification_status === 'PENDING' && (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setCorrectionProof(proof)
                          setCorrectionNote('')
                        }}
                        className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                      >
                        Request Correction
                      </button>
                      <button
                        type="button"
                        onClick={() => handleProofDecision(proof.id, 'REJECTED')}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => handleProofDecision(proof.id, 'VERIFIED')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verify Delivery
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* All Volunteers Roster */}
      <div className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Users className="h-4 w-4 text-sky-600" />
          All Registered Volunteers Roster ({volunteersEnriched.length})
        </h2>
        <DataTable
          data={volunteersEnriched}
          searchPlaceholder="Search volunteer name, skills, vehicle..."
          columns={[
            { header: 'Volunteer', accessor: 'full_name', render: (v) => <div><p className="font-bold text-slate-900">{v.full_name}</p><p className="text-[11px] text-slate-500">{v.phone}</p></div> },
            { header: 'Availability', accessor: 'availability', render: (v) => <StatusBadge status={v.availability} size="xs" /> },
            { header: 'Vehicle', accessor: 'vehicle_type' },
            { header: 'Max Capacity', accessor: 'max_capacity', render: (v) => `${v.max_capacity} kg` },
            { header: 'Skills', accessor: 'skills' },
            { header: 'Account Status', accessor: 'account_status', render: (v) => <StatusBadge status={v.account_status} size="xs" /> },
          ]}
        />
      </div>

      {/* Assign / Reassign Volunteer Modal */}
      <Modal
        open={Boolean(reassignTask)}
        onClose={() => setReassignTask(null)}
        title={`Assign / Reassign Volunteer — Task #${reassignTask?.id || ''}`}
        subtitle={reassignTask?.destination}
      >
        <form onSubmit={handleReassignSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Verified &amp; Available Volunteer
            </label>
            <select
              required
              value={selectedVolId}
              onChange={(e) => setSelectedVolId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-medium"
            >
              <option value="">Choose volunteer...</option>
              {volunteersEnriched
                .filter((v) => v.account_status === 'VERIFIED')
                .map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.full_name} — {v.availability} ({v.vehicle_type}, {v.max_capacity} kg)
                  </option>
                ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReassignTask(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer">Confirm Assignment</button>
          </div>
        </form>
      </Modal>

      {/* Create Dispatch Task Modal */}
      <Modal open={openCreate} onClose={() => setOpenCreate(false)} title="Create New Dispatch Task">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Delivery Plan</label>
              <select
                value={newTask.deliveryPlanId}
                onChange={(e) => setNewTask((p) => ({ ...p, deliveryPlanId: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              >
                {deliveryPlans.map((dp) => (
                  <option key={dp.id} value={dp.id}>Plan #{dp.id} ({dp.plan_status})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Assign Available Volunteer</label>
              <select
                value={newTask.volunteerProfileId}
                onChange={(e) => setNewTask((p) => ({ ...p, volunteerProfileId: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="">Leave Unassigned</option>
                {availableVolunteers.map((v) => (
                  <option key={v.id} value={v.id}>{v.full_name} ({v.vehicle_type})</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Pickup Location *</label>
            <input
              type="text"
              required
              value={newTask.pickupLocation}
              onChange={(e) => setNewTask((p) => ({ ...p, pickupLocation: e.target.value }))}
              placeholder="NGO Warehouse address"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Destination *</label>
            <input
              type="text"
              required
              value={newTask.destination}
              onChange={(e) => setNewTask((p) => ({ ...p, destination: e.target.value }))}
              placeholder="Relief camp / affected ward handover point"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Cargo Summary</label>
            <input
              type="text"
              value={newTask.cargoSummary}
              onChange={(e) => setNewTask((p) => ({ ...p, cargoSummary: e.target.value }))}
              placeholder="e.g. 50x Water Cans + 25x Medical Kits"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpenCreate(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer">Create &amp; Offer Task</button>
          </div>
        </form>
      </Modal>

      {/* Request Delivery Proof Correction Modal */}
      <Modal
        open={Boolean(correctionProof)}
        onClose={() => setCorrectionProof(null)}
        title={`Request Delivery Proof Correction — PROOF-${correctionProof?.id || ''}`}
        subtitle="Volunteer will be notified to submit corrected handover documentation."
      >
        <form onSubmit={handleCorrectionSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Correction Instructions <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={correctionNote}
              onChange={(e) => setCorrectionNote(e.target.value)}
              placeholder="e.g. Photo is blurry; please re-upload clear image showing signed beneficiary roster and exact unit count."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCorrectionProof(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer">Send Correction Request</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
