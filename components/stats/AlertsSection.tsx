import Link from 'next/link'
import { AlertTriangle, XCircle, Info } from 'lucide-react'
import type { GlobalStats } from '@/types/admin'

interface AlertItem {
  type: 'error' | 'warning' | 'info'
  message: string
  href: string
}

function Alert({ type, message, href }: AlertItem) {
  const config = {
    error: { bg: 'bg-red-50 border-red-200 hover:bg-red-100', icon: XCircle, iconColor: 'text-red-500', textColor: 'text-red-700' },
    warning: { bg: 'bg-amber-50 border-amber-200 hover:bg-amber-100', icon: AlertTriangle, iconColor: 'text-amber-500', textColor: 'text-amber-700' },
    info: { bg: 'bg-blue-50 border-blue-200 hover:bg-blue-100', icon: Info, iconColor: 'text-blue-500', textColor: 'text-blue-700' },
  }

  const { bg, icon: Icon, iconColor, textColor } = config[type]

  return (
    <Link
      href={href}
      className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg border transition-colors ${bg}`}
    >
      <Icon className={`w-4 h-4 flex-shrink-0 ${iconColor}`} />
      <p className={`text-sm font-medium ${textColor}`}>{message}</p>
    </Link>
  )
}

export function AlertsSection({ stats }: { stats: GlobalStats }) {
  const alerts: AlertItem[] = []

  const urgentCount = stats.open_tickets_by_priority.urgent
  if (urgentCount > 0) {
    alerts.push({
      type: 'error',
      message: `${urgentCount} ticket${urgentCount > 1 ? 's' : ''} urgent${urgentCount > 1 ? 's' : ''} non assigné${urgentCount > 1 ? 's' : ''}`,
      href: '/tickets?priority=urgent',
    })
  }

  if (stats.setup_pending_count > 0) {
    const n = stats.setup_pending_count
    alerts.push({
      type: 'warning',
      message: `${n} setup${n > 1 ? 's' : ''} en attente`,
      href: '/restaurants',
    })
  }

  if (stats.inactive_restaurants > 0) {
    const n = stats.inactive_restaurants
    alerts.push({
      type: 'warning',
      message: `${n} restaurant${n > 1 ? 's' : ''} en past_due ou inactif${n > 1 ? 's' : ''}`,
      href: '/restaurants',
    })
  }

  if (alerts.length === 0) return null

  return (
    <div className="flex flex-col gap-2 mb-6">
      {alerts.map((alert, i) => (
        <Alert key={i} {...alert} />
      ))}
    </div>
  )
}
