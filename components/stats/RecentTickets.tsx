import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { SupportTicket } from '@/types/admin'
import { Card } from '@/components/ui/Card'
import { PriorityBadge, TicketStatusBadge } from '@/components/ui/StatusBadge'
import { formatRelativeDate } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

export function RecentTickets({ tickets }: { tickets: SupportTicket[] }) {
  return (
    <Card
      title="Tickets récents"
      description="Derniers tickets ouverts"
      actions={
        <Link href="/tickets">
          <Button variant="ghost" size="sm">
            Voir tout <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      }
      padding={false}
    >
      <div className="divide-y divide-gray-100">
        {tickets.slice(0, 5).map((t) => (
          <Link
            key={t.id}
            href={`/tickets/${t.id}`}
            className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                {(t.unread_count ?? 0) > 0 && (
                  <span className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
                )}
                <p className="text-sm font-medium text-gray-800 truncate">{t.subject}</p>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">{t.restaurant_name} · {formatRelativeDate(t.updated_at)}</p>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <PriorityBadge priority={t.priority} />
              <TicketStatusBadge status={t.status} />
            </div>
          </Link>
        ))}
      </div>
    </Card>
  )
}
