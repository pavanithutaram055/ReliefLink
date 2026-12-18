import { FlaskConical, ShieldAlert } from 'lucide-react'
import { IS_DEV_MOCK_MODE, ROLE_DASHBOARD_ROUTES, ROLE_LABELS, ROLES } from '../../utils/constants'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function DevModeBanner({ compact = false }) {
  const { user, enterDevPreview } = useAuth()
  const navigate = useNavigate()

  if (!IS_DEV_MOCK_MODE) return null

  function handleQuickSwitch(role) {
    enterDevPreview(role)
    navigate(ROLE_DASHBOARD_ROUTES[role])
  }

  return (
    <div className="bg-amber-950 text-amber-100 border-b border-amber-800/80 px-4 py-2 text-xs">
      <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 font-semibold text-amber-200">
            <FlaskConical className="h-3.5 w-3.5" />
            DEV PREVIEW MODE
          </span>
          <span className="text-amber-100/90">
            Using isolated sample data from <code className="text-amber-300">src/mock/</code>{' '}
            (<code className="text-amber-300">VITE_USE_MOCK_DATA=true</code>).
            {!compact && (
              <span className="hidden md:inline">
                {' '}
                Spring Boot REST APIs &amp; JWT Security are awaiting backend implementation.
              </span>
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-amber-300/90 mr-1">
            <ShieldAlert className="h-3 w-3" />
            Preview Role:
          </span>
          {Object.values(ROLES).map((role) => {
            const active = user?.role === role
            return (
              <button
                key={role}
                type="button"
                onClick={() => handleQuickSwitch(role)}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-amber-400 text-slate-950 shadow-xs'
                    : 'bg-amber-900/70 text-amber-200 hover:bg-amber-800'
                }`}
                title={`Preview ${ROLE_LABELS[role]} workspace`}
              >
                {role}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
