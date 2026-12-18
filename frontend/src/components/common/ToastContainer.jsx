import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useNotifications } from '../../context/NotificationContext'

const VARIANT_MAP = {
  success: {
    icon: CheckCircle2,
    classes: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    iconColor: 'text-emerald-600',
  },
  warning: {
    icon: AlertCircle,
    classes: 'border-amber-200 bg-amber-50 text-amber-900',
    iconColor: 'text-amber-600',
  },
  error: {
    icon: AlertCircle,
    classes: 'border-rose-200 bg-rose-50 text-rose-900',
    iconColor: 'text-rose-600',
  },
  info: {
    icon: Info,
    classes: 'border-sky-200 bg-sky-50 text-sky-900',
    iconColor: 'text-sky-600',
  },
}

export default function ToastContainer() {
  const { toasts, dismissToast } = useNotifications()
  if (!toasts.length) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => {
        const cfg = VARIANT_MAP[t.variant] || VARIANT_MAP.info
        const Icon = cfg.icon
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ${cfg.classes}`}
          >
            <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${cfg.iconColor}`} />
            <div className="flex-1 min-w-0">
              {t.title && <p className="text-sm font-semibold">{t.title}</p>}
              {t.message && <p className="text-xs opacity-90 mt-0.5">{t.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="rounded p-0.5 opacity-60 hover:opacity-100 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
