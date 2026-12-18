import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useNotifications } from '../../context/NotificationContext'
import DataTable from '../../components/tables/DataTable'
import StatusBadge from '../../components/common/StatusBadge'
import Modal from '../../components/common/Modal'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'
import { RESOURCE_UNITS } from '../../utils/constants'
import { formatDate, formatQuantity } from '../../utils/formatters'

export default function NgoResourcesPage() {
  const { user } = useAuth()
  const { partnerOrganizations, resourceOffers, addResourceOffer } = usePreviewData()
  const { pushToast } = useNotifications()

  const myOrg =
    partnerOrganizations.find((o) => o.user_id === user?.id) || partnerOrganizations[0]
  const myOffers = resourceOffers.filter((r) => r.ngo_id === myOrg?.id)

  const [openAdd, setOpenAdd] = useState(false)
  const [form, setForm] = useState({
    resource_name: '',
    total_quantity: '',
    unit: 'Kits',
    expiry_date: '',
    availability_status: 'AVAILABLE',
  })

  async function handleAdd(e) {
    e.preventDefault()
    if (!form.resource_name.trim() || !form.total_quantity) return
    try {
      await addResourceOffer(form, user, myOrg?.id || 1)
      pushToast({
        title: 'Resource Lot Published',
        message: `${form.total_quantity} ${form.unit} of ${form.resource_name} saved to resource_offers.`,
        variant: 'success',
      })
      setForm({ resource_name: '', total_quantity: '', unit: 'Kits', expiry_date: '', availability_status: 'AVAILABLE' })
      setOpenAdd(false)
    } catch {
      // Error toast already shown by context
    }
  }

  const columns = [
    { header: 'Resource Name', accessor: 'resource_name', render: (o) => <span className="font-bold text-slate-900">{o.resource_name}</span> },
    { header: 'Total Stock', key: 'total', render: (o) => formatQuantity(o.total_quantity, o.unit) },
    { header: 'Reserved', key: 'reserved', render: (o) => formatQuantity(o.reserved_quantity, o.unit) },
    {
      header: 'Available Now',
      key: 'avail',
      render: (o) => (
        <span className="font-bold text-emerald-700">
          {formatQuantity(Number(o.total_quantity) - Number(o.reserved_quantity), o.unit)}
        </span>
      ),
    },
    { header: 'Expiry Date', accessor: 'expiry_date', render: (o) => formatDate(o.expiry_date) },
    { header: 'Availability', accessor: 'availability_status', render: (o) => <StatusBadge status={o.availability_status} size="xs" /> },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">NGO Resource Inventory</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Maintain warehouse stock in <code className="font-mono">resource_offers</code> for rapid coordinator matching.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <BackendPendingBadge endpoint="POST /api/resources/offers" />
          <button
            type="button"
            onClick={() => setOpenAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Resource Lot
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={myOffers}
        searchPlaceholder="Search resource name, unit..."
      />

      <Modal open={openAdd} onClose={() => setOpenAdd(false)} title="Add Resource Offer to Inventory">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Resource Name *</label>
            <input
              type="text"
              required
              value={form.resource_name}
              onChange={(e) => setForm((p) => ({ ...p, resource_name: e.target.value }))}
              placeholder="e.g. Solar Relief Lanterns, Pediatric ORS Kits"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Total Quantity *</label>
              <input
                type="number"
                min="1"
                required
                value={form.total_quantity}
                onChange={(e) => setForm((p) => ({ ...p, total_quantity: e.target.value }))}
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Expiry Date (Optional)</label>
              <input
                type="date"
                value={form.expiry_date}
                onChange={(e) => setForm((p) => ({ ...p, expiry_date: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={form.availability_status}
                onChange={(e) => setForm((p) => ({ ...p, availability_status: e.target.value }))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              >
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="LOW_STOCK">LOW_STOCK</option>
                <option value="UNAVAILABLE">UNAVAILABLE</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer">Save Resource Lot</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
