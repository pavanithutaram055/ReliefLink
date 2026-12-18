import { Link, Outlet } from 'react-router-dom'
import { HeartHandshake, LogIn, UserPlus } from 'lucide-react'
import DevModeBanner from '../components/common/DevModeBanner'
import { useAuth } from '../context/AuthContext'
import { ROLE_DASHBOARD_ROUTES } from '../utils/constants'

export default function PublicLayout() {
  const { isAuthenticated, user } = useAuth()

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <DevModeBanner />
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 py-3.5">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                ReliefLink
              </span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-wider text-emerald-700 leading-none">
                Humanitarian Coordination
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
            <a href="#problem" className="hover:text-emerald-700 transition">The Problem</a>
            <a href="#workflow" className="hover:text-emerald-700 transition">How It Works</a>
            <a href="#stakeholders" className="hover:text-emerald-700 transition">Stakeholders</a>
            <a href="#transparency" className="hover:text-emerald-700 transition">Transparency</a>
            <a href="#map-preview" className="hover:text-emerald-700 transition">Live Map</a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link
                to={ROLE_DASHBOARD_ROUTES[user.role] || '/'}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition"
              >
                Open {user.role} Console
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
