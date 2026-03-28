export const dynamic = 'force-dynamic'

import { Suspense } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { RestaurantTable } from '@/components/restaurants/RestaurantTable'
import { RestaurantFilters } from '@/components/restaurants/RestaurantFilters'
import { createSupabaseServer } from '@/lib/supabase-server'
import type { RestaurantListItem, SubscriptionStatus, SubscriptionTier } from '@/types/admin'

interface SearchParams {
  search?: string
  status?: string
  tier?: string
  setup?: string
}

function filterRestaurants(restaurants: RestaurantListItem[], params: SearchParams) {
  return restaurants.filter((r) => {
    if (params.search) {
      const q = params.search.toLowerCase()
      if (!r.name.toLowerCase().includes(q) && !r.cuisine_type?.toLowerCase().includes(q)) return false
    }
    if (params.status && r.subscription_status !== params.status as SubscriptionStatus) return false
    if (params.tier && r.subscription_tier !== params.tier as SubscriptionTier) return false
    if (params.setup === 'pending' && (!r.setup_requested_at || r.setup_completed_at)) return false
    if (params.setup === 'completed' && !r.setup_completed_at) return false
    if (params.setup === 'none' && (r.setup_requested_at || r.setup_completed_at)) return false
    return true
  })
}

export default async function RestaurantsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const supabase = createSupabaseServer()

  const [{ data: allRestaurants }, { data: allTickets }, { data: teamMembers }] = await Promise.all([
    supabase
      .from('restaurants')
      .select('id, name, cuisine_type, subscription_tier, subscription_status, monthly_calls_used, monthly_calls_included, setup_completed_at, setup_requested_at, assigned_to, trial_ends_at, created_at, phone, address, stripe_customer_id, internal_notes')
      .order('created_at', { ascending: false }),
    supabase.from('support_tickets').select('id, restaurant_id, status').in('status', ['open', 'in_progress', 'waiting_customer']),
    supabase.from('zanoxia_team').select('id, full_name'),
  ])

  const teamMap: Record<string, string> = Object.fromEntries(
    (teamMembers ?? []).map((m) => [m.id, m.full_name]),
  )

  const ticketsPerRestaurant: Record<string, number> = {}
  ;(allTickets ?? []).forEach((t) => {
    ticketsPerRestaurant[t.restaurant_id] = (ticketsPerRestaurant[t.restaurant_id] ?? 0) + 1
  })

  const restaurants: RestaurantListItem[] = (allRestaurants ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    cuisine_type: r.cuisine_type ?? undefined,
    phone: r.phone ?? undefined,
    address: r.address ?? undefined,
    stripe_customer_id: r.stripe_customer_id ?? undefined,
    internal_notes: r.internal_notes ?? undefined,
    subscription_tier: (r.subscription_tier ?? 'starter') as RestaurantListItem['subscription_tier'],
    subscription_status: (r.subscription_status ?? 'inactive') as RestaurantListItem['subscription_status'],
    monthly_calls_used: r.monthly_calls_used ?? 0,
    monthly_calls_included: r.monthly_calls_included ?? 0,
    trial_ends_at: r.trial_ends_at ?? undefined,
    setup_requested_at: r.setup_requested_at ?? undefined,
    setup_completed_at: r.setup_completed_at ?? undefined,
    assigned_to: r.assigned_to ?? undefined,
    assigned_to_name: r.assigned_to ? teamMap[r.assigned_to] : undefined,
    open_tickets_count: ticketsPerRestaurant[r.id] ?? 0,
    created_at: r.created_at,
  }))

  const filtered = filterRestaurants(restaurants, searchParams)
  const activeCount = restaurants.filter((r) => r.subscription_status === 'active').length
  const trialCount = restaurants.filter((r) => r.subscription_status === 'trial').length

  return (
    <div>
      <PageHeader
        title="Restaurants"
        description={`${restaurants.length} restaurants · ${activeCount} actifs · ${trialCount} en essai`}
      />

      <Suspense>
        <RestaurantFilters />
      </Suspense>

      <div className="text-xs text-gray-400 mb-2 px-1">
        {filtered.length} résultat{filtered.length !== 1 ? 's' : ''}
      </div>

      <RestaurantTable restaurants={filtered} />
    </div>
  )
}
