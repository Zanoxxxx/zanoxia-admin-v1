import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { RestaurantListItem } from '@/types/admin'
import { Card } from '@/components/ui/Card'
import { TierBadge, SubscriptionStatusBadge } from '@/components/ui/StatusBadge'
import { formatRelativeDate } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

export function RecentRestaurants({ restaurants }: { restaurants: RestaurantListItem[] }) {
  return (
    <Card
      title="Restaurants récents"
      description="Dernières inscriptions"
      actions={
        <Link href="/restaurants">
          <Button variant="ghost" size="sm">
            Voir tout <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      }
      padding={false}
    >
      <div className="divide-y divide-gray-100">
        {restaurants.slice(0, 5).map((r) => (
          <Link
            key={r.id}
            href={`/restaurants/${r.id}`}
            className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">{r.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">{formatRelativeDate(r.created_at)}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 ml-3">
              <TierBadge tier={r.subscription_tier} />
              <SubscriptionStatusBadge status={r.subscription_status} />
            </div>
          </Link>
        ))}
      </div>
    </Card>
  )
}
