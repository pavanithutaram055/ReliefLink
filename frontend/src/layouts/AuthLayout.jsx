import { Link, Outlet } from 'react-router-dom'
import { HeartHandshake, ShieldCheck } from 'lucide-react'
import DevModeBanner from '../components/common/DevModeBanner'

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DevModeBanner compact />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-slate-950 text-white p-10 relative overflow-hidden">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
          <div className="absolute -left-24 bottom-10 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />

          <Link to="/" className="relative z-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-slate-950">
              <HeartHandshake className="h-6 w-6" />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight">ReliefLink</p>
              <p className="text-[11px] text-emerald-400 font-semibold">
                Smart Relief &amp; Assistance Coordination
              </p>
            </div>
          </Link>

          <div className="relative z-10 space-y-6">
            <h1 className="text-3xl font-extrabold leading-tight">
              Verified, Duplicate-Free Humanitarian Coordination.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Connecting citizens, verified field volunteers, district field controllers,
              and partner NGOs with end-to-end delivery accountability and OpenStreetMap visibility.
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {[
                'Admin Oversight & Verification',
                'Field Controller Severity & IMD Hub',
                'NGO Resource Inventory & Allocation',
                'Volunteer & Citizen Reporting',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-slate-200"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-xs text-slate-400">
            Authentication UI prepared for Spring Security + JWT backend integration.
          </p>
        </div>

        <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-lg">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
