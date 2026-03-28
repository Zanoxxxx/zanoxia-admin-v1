'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { RestaurantListItem } from '@/types/admin'
import { DataTable, Column } from '@/components/ui/DataTable'
import { TierBadge, SubscriptionStatusBadge } from '@/components/ui/StatusBadge'
import { SetupBadge } from './SetupBadge'
import { formatRelativeDate } from '@/lib/utils'
import { Eye, Ticket } from 'lucide-react'

interface RestaurantTableProps {
  restaurants: RestaurantListItem[]
}

export function RestaurantTable({ restaurants }: RestaurantTableProps) {
  const router = useRouter()

  const columns: Column<RestaurantListItem>[] = [
    {
      key: 'name',
      header: 'Restaurant',
      render: (r) => (
        <div>
          <p className="font-medium text-gray-900 text-sm">{r.name}</p>
          {r.cuisine_type && <p className="text-xs text-gray-400">{r.cuisine_type}</p>}
        </div>
      ),
    },
    {
      key: 'tier',
      header: 'Plan',
      render: (r) => <TierBadge tier={r.subscription_tier} />,
    },
    {
      key: 'status',
      header: 'Statut',
      render: (r) => <SubscriptionStatusBadge status={r.subscription_status} />,
    },
    {
      key: 'calls',
      header: 'Appels',
      render: (r) => {
        const pct = Math.round((r.monthly_calls_used / r.monthly_calls_included) * 100)
        const isHigh = pct > 85
        return (
          <div className="min-w-24">
            <div className="flex items-center justify-between mb-1">
              <span className={`text-xs font-medium ${isHigh ? 'text-orange-600' : 'text-gray-700'}`}>
                {r.monthly_calls_used}/{r.monthly_calls_included}
              </span>
              <span className={`text-xs ${isHigh ? 'text-orange-500' : 'text-gray-400'}`}>{pct}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${isHigh ? 'bg-orange-400' : 'bg-primary'}`}
                style={{ width: `${Math.min(pct, 100)}%` }}
              />
            </div>
          </div>
        )
      },
    },
    {
      key: 'setup',
      header: 'Setup',
      render: (r) => (
        <SetupBadge
          setupRequestedAt={r.setup_requested_at}
          setupCompletedAt={r.setup_completed_at}
        />
      ),
    },
    {
      key: 'assigned',
      header: 'Assigné à',
      render: (r) => (
        <span className="text-sm text-gray-600">{r.assigned_to_name ?? '—'}</span>
      ),
    },
    {
      key: 'tickets',
      header: 'Tickets',
      render: (r) => r.open_tickets_count > 0 ? (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-orange-600">
          <Ticket className="w-3 h-3" />
          {r.open_tickets_count}
        </span>
      ) : (
        <span className="text-xs text-gray-400">0</span>
      ),
    },
    {
      key: 'created',
      header: 'Inscrit',
      render: (r) => <span className="text-xs text-gray-400">{formatRelativeDate(r.created_at)}</span>,
    },
    {
      key: 'actions',
      header: '',
      render: (r) => (
        <Link
          href={`/restaurants/${r.id}`}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary-dark font-medium px-2.5 py-1.5 rounded-lg hover:bg-primary/5 transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          Voir
        </Link>
      ),
    },
  ]

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <DataTable
        columns={columns}
        data={restaurants}
        keyExtractor={(r) => r.id}
        onRowClick={(r) => router.push(`/restaurants/${r.id}`)}
        emptyMessage="Aucun restaurant trouvé"
      />
    </div>
  )
}
