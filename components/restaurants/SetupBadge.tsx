import { differenceInHours, parseISO } from 'date-fns'
import { clsx } from '@/lib/utils'
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react'

interface SetupBadgeProps {
  setupRequestedAt?: string | null
  setupCompletedAt?: string | null
}

export function SetupBadge({ setupRequestedAt, setupCompletedAt }: SetupBadgeProps) {
  if (setupCompletedAt) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
        <CheckCircle className="w-3 h-3" />
        Complété
      </span>
    )
  }

  if (setupRequestedAt) {
    const hoursAgo = differenceInHours(new Date(), parseISO(setupRequestedAt))
    const isLate = hoursAgo > 24
    return (
      <span
        className={clsx(
          'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium',
          isLate ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
        )}
      >
        {isLate ? <AlertTriangle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
        Demandé il y a {hoursAgo}h
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-500">
      Non demandé
    </span>
  )
}
