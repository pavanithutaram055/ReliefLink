import { NavLink } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  Bell,
  Building2,
  ClipboardCheck,
  ClipboardList,
  CloudRain,
  FilePlus2,
  HeartHandshake,
  History,
  LayoutDashboard,
  Map,
  Megaphone,
  Package,
  ShieldCheck,
  Truck,
  UserCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react'
import { ROLES, ROLE_LABELS } from '../../utils/constants'

const NAV_BY_ROLE = {
  [ROLES.ADMIN]: [
    { to: '/admin', label: 'Platform Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/communications', label: 'Comms & Broadcasts', icon: Megaphone },
    { to: '/admin/verifications', label: 'Stakeholder Verifications', icon: UserCheck },
    { to: '/admin/users', label: 'User Accounts', icon: Users },
    { to: '/admin/requests', label: 'All Relief Requests', icon: ClipboardList },
    { to: '/admin/duplicates', label: 'Duplicates & Discrepancies', icon: AlertTriangle },
    { to: '/admin/disasters', label: 'Disasters & Areas', icon: CloudRain },
    { to: '/admin/operations', label: 'NGO & Field Oversight', icon: Building2 },
    { to: '/admin/map', label: 'Geographical Map', icon: Map },
    { to: '/admin/activity', label: 'Activity History', icon: Activity },
  ],
  [ROLES.COORDINATOR]: [
    { to: '/coordinator', label: 'Field Controller Hub', icon: LayoutDashboard, end: true },
    { to: '/coordinator/verifications', label: 'Report Verification & Severity', icon: ClipboardCheck },
    { to: '/coordinator/weather', label: 'IMD Weather & Alerts', icon: CloudRain },
    { to: '/coordinator/ngo-coordination', label: 'NGOs & Aid Allocation', icon: Building2 },
    { to: '/coordinator/dispatch', label: 'Volunteer Dispatch & Proofs', icon: Truck },
    { to: '/coordinator/beneficiaries', label: 'Beneficiaries & Distributions', icon: Users },
    { to: '/coordinator/discrepancies', label: 'Duplicates & Discrepancies', icon: AlertTriangle },
    { to: '/coordinator/map', label: 'District Operations Map', icon: Map },
  ],
  [ROLES.NGO]: [
    { to: '/ngo', label: 'NGO Dashboard', icon: LayoutDashboard, end: true },
    { to: '/ngo/requests', label: 'Assistance Requests', icon: ClipboardList },
    { to: '/ngo/resources', label: 'Resource Inventory', icon: Package },
    { to: '/ngo/deliveries', label: 'Allocations & Distributions', icon: Truck },
    { to: '/ngo/map', label: 'Relief Coverage Map', icon: Map },
    { to: '/ngo/profile', label: 'Organisation Profile', icon: Building2 },
  ],
  [ROLES.VOLUNTEER]: [
    { to: '/volunteer', label: 'Volunteer Dashboard', icon: LayoutDashboard, end: true },
    { to: '/volunteer/submit', label: 'Submit Need Report', icon: FilePlus2 },
    { to: '/volunteer/requests', label: 'Submitted Requests', icon: ClipboardList },
    { to: '/volunteer/tasks', label: 'Dispatch Tasks & Proofs', icon: Truck },
    { to: '/volunteer/history', label: 'Assistance History', icon: History },
    { to: '/volunteer/map', label: 'Nearby Relief Map', icon: Map },
  ],
  [ROLES.USER]: [
    { to: '/user', label: 'Citizen Portal', icon: LayoutDashboard, end: true },
    { to: '/user/submit', label: 'Request Assistance', icon: FilePlus2 },
    { to: '/user/history', label: 'My Assistance History', icon: History },
    { to: '/user/map', label: 'Relief Points Map', icon: Map },
  ],
}

export default function Sidebar({ role, open, onClose }) {
  const navItems = NAV_BY_ROLE[role] || []

  const content = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-200 w-64 shrink-0 border-r border-slate-800">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
        <NavLink to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 shadow-sm">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-extrabold tracking-tight text-white leading-none">
              ReliefLink
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400 mt-1">
              {ROLE_LABELS[role] || 'Workspace'}
            </p>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white border border-transparent'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          )
        })}

        <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-1">
          <p className="px-3.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Account
          </p>
          <NavLink
            to="/notifications"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                isActive
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`
            }
          >
            <Bell className="h-4 w-4 shrink-0" />
            <span>Notifications</span>
          </NavLink>
          <NavLink
            to="/profile"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                isActive
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`
            }
          >
            <UserCircle className="h-4 w-4 shrink-0" />
            <span>Profile &amp; Verification</span>
          </NavLink>
        </div>
      </nav>

      <div className="border-t border-slate-800 p-4">
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 text-[11px] text-slate-400 space-y-1">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Transparency Mode</span>
          </div>
          <p className="leading-relaxed">
            Every verification, allocation &amp; handover is logged for auditability.
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen">{content}</aside>

      {/* Mobile Drawer Sidebar */}
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={onClose} />
          <div className="relative z-10 flex h-full">{content}</div>
        </div>
      )}
    </>
  )
}
