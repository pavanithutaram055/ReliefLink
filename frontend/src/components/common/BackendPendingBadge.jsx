import { ServerOff } from 'lucide-react'
import { IS_DEV_MOCK_MODE } from '../../utils/constants'

export default function BackendPendingBadge({ label = 'Awaiting Backend API', endpoint }) {
  // Hide pending badges in live backend integration mode
  if (!IS_DEV_MOCK_MODE) return null

  return (
    <span
      title={
        endpoint
          ? `Prepared for Spring Boot endpoint: ${endpoint}`
          : 'UI workflow ready'
      }
      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
    >
      <ServerOff className="h-3 w-3 text-slate-500" />
      <span>{label}</span>
      {endpoint && <code className="hidden sm:inline text-[10px] text-slate-500">{endpoint}</code>}
    </span>
  )
}
