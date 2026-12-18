import { useState } from 'react'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import DataTable from '../../components/tables/DataTable'
import StatusBadge from '../../components/common/StatusBadge'
import BackendPendingBadge from '../../components/common/BackendPendingBadge'
import { ACCOUNT_STATUS, ROLES } from '../../utils/constants'
import { formatDate } from '../../utils/formatters'

export default function AdminUsersPage() {
  const { user: adminUser } = useAuth()
  const { users, updateUserAccountStatus } = usePreviewData()
  const { pushToast } = useNotifications()
  const [roleFilter, setRoleFilter] = useState('ALL')

  const filtered = users.filter((u) => roleFilter === 'ALL' || u.role === roleFilter)

  function handleStatusChange(userId, nextStatus) {
    updateUserAccountStatus(userId, nextStatus, adminUser.full_name)
    pushToast({
      title: 'Account Status Updated (Preview)',
      message: `Updated users#${userId} account_status to ${nextStatus}.`,
      variant: nextStatus === 'BLOCKED' ? 'warning' : 'success',
    })
  }

  const columns = [
    {
      header: 'User',
      accessor: 'full_name',
      render: (u) => (
        <div>
          <p className="font-bold text-slate-900">{u.full_name}</p>
          <p className="text-[11px] text-slate-500">{u.email}</p>
        </div>
      ),
    },
    { header: 'Phone', accessor: 'phone' },
    {
      header: 'Role',
      accessor: 'role',
      render: (u) => (
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
          {u.role}
        </span>
      ),
    },
    {
      header: 'Account Status',
      accessor: 'account_status',
      render: (u) => <StatusBadge status={u.account_status} size="xs" />,
    },
    {
      header: 'Registered',
      accessor: 'created_at',
      render: (u) => formatDate(u.created_at),
    },
    {
      header: 'Status Control',
      key: 'actions',
      render: (u) =>
        u.role === ROLES.ADMIN ? (
          <span className="text-[11px] text-slate-400">Protected Admin</span>
        ) : (
          <select
            value={u.account_status}
            onChange={(e) => handleStatusChange(u.id, e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium"
          >
            {Object.values(ACCOUNT_STATUS).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">User Account Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect and update <code className="font-mono">users.account_status</code> across all 5 stakeholder roles.
          </p>
        </div>
        <BackendPendingBadge endpoint="PATCH /api/users/{id}/status" />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        searchPlaceholder="Search by name, email, phone..."
        filterControls={
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="ALL">All Roles ({users.length})</option>
            {Object.values(ROLES).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        }
      />
    </div>
  )
}
