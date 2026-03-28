'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { SupportTicket } from '@/types/admin'
import { DataTable, Column } from '@/components/ui/DataTable'
import { TicketStatusBadge, PriorityBadge, CategoryBadge } from '@/components/ui/StatusBadge'
import { formatRelativeDate } from '@/lib/utils'

interface TicketTableProps {
  tickets: SupportTicket[]
}

export function TicketTable({ tickets }: TicketTableProps) {
  const router = useRouter()

  const columns: Column<SupportTicket>[] = [
    {
      key: 'subject',
      header: 'Ticket',
      render: (t) => (
        <div className="flex items-start gap-2 max-w-xs">
          {(t.unread_count ?? 0) > 0 && (
            <span className="mt-1.5 w-2 h-2 bg-primary rounded-full flex-shrink-0" />
          )}
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-800 truncate">{t.subject}</p>
            <p className="text-xs text-gray-400 font-mono">#{t.id.slice(-6)}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'restaurant',
      header: 'Restaurant',
      render: (t) => (
        <Link
          href={`/restaurants/${t.restaurant_id}`}
          onClick={(e) => e.stopPropagation()}
          className="text-sm text-primary hover:text-primary-dark font-medium"
        >
          {t.restaurant_name ?? '—'}
        </Link>
      ),
    },
    {
      key: 'category',
      header: 'Catégorie',
      render: (t) => <CategoryBadge category={t.category} />,
    },
    {
      key: 'priority',
      header: 'Priorité',
      render: (t) => <PriorityBadge priority={t.priority} />,
    },
    {
      key: 'status',
      header: 'Statut',
      render: (t) => <TicketStatusBadge status={t.status} />,
    },
    {
      key: 'assigned',
      header: 'Assigné à',
      render: (t) => (
        <span className="text-sm text-gray-600">{t.assigned_to_name ?? <span className="text-gray-300">—</span>}</span>
      ),
    },
    {
      key: 'updated',
      header: 'Dernière activité',
      render: (t) => (
        <span className="text-xs text-gray-400">{formatRelativeDate(t.updated_at)}</span>
      ),
    },
  ]

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <DataTable
        columns={columns}
        data={tickets}
        keyExtractor={(t) => t.id}
        onRowClick={(t) => router.push(`/tickets/${t.id}`)}
        emptyMessage="Aucun ticket trouvé"
      />
    </div>
  )
}
