export const dynamic = 'force-dynamic'

import { createSupabaseServer } from '@/lib/supabase-server'
import type { GlobalStats, MrrDataPoint, RestaurantListItem, SupportTicket } from '@/types/admin'
import { PageHeader } from '@/components/layout/PageHeader'
import { GlobalStatsCards } from '@/components/stats/GlobalStatsCards'
import { AlertsSection } from '@/components/stats/AlertsSection'
import { MrrChart } from '@/components/stats/MrrChart'
import { ConversionFunnel } from '@/components/stats/ConversionFunnel'
import { RecentRestaurants } from '@/components/stats/RecentRestaurants'
import { RecentTickets } from '@/components/stats/RecentTickets'

const MRR_BY_TIER: Record<string, number> = {
  starter: 79,
  growth: 149,
  premium: 249,
}

export default async function DashboardPage() {
  const supabase = createSupabaseServer()

  // Toutes les données en parallèle
  const [{ data: allRestaurants }, { data: allTickets }, { data: teamMembers }] =
    await Promise.all([
      supabase
        .from('restaurants')
        .select(
          'id, name, cuisine_type, subscription_status, subscription_tier, monthly_calls_used, monthly_calls_included, created_at, setup_completed_at, setup_requested_at, assigned_to, trial_ends_at',
        )
        .order('created_at', { ascending: false }),
      supabase
        .from('support_tickets')
        .select(
          'id, restaurant_id, subject, status, priority, category, created_at, updated_at, assigned_to',
        )
        .order('updated_at', { ascending: false }),
      supabase.from('zanoxia_team').select('id, full_name'),
    ])

  const restaurants = allRestaurants ?? []
  const tickets = allTickets ?? []

  // Lookup rapide team id → nom
  const teamMap: Record<string, string> = Object.fromEntries(
    (teamMembers ?? []).map((m) => [m.id, m.full_name]),
  )

  // Lookup restaurantId → nom (pour enrichir les tickets)
  const restaurantNameMap: Record<string, string> = Object.fromEntries(
    restaurants.map((r) => [r.id, r.name]),
  )

  // Calculs stats
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const activeRestaurants = restaurants.filter((r) => r.subscription_status === 'active')
  const trialRestaurants = restaurants.filter((r) => r.subscription_status === 'trial')
  const inactiveRestaurants = restaurants.filter(
    (r) => !['active', 'trial'].includes(r.subscription_status ?? ''),
  )
  const newThisMonth = restaurants.filter((r) => r.created_at >= startOfMonth)
  const setupPending = restaurants.filter((r) => r.setup_requested_at && !r.setup_completed_at)

  const mrr = activeRestaurants.reduce(
    (sum, r) => sum + (MRR_BY_TIER[r.subscription_tier ?? ''] ?? 0),
    0,
  )
  const totalCalls = restaurants.reduce((sum, r) => sum + (r.monthly_calls_used ?? 0), 0)

  const openTickets = tickets.filter((t) => !['closed', 'resolved'].includes(t.status))

  const stats: GlobalStats = {
    total_restaurants: restaurants.length,
    active_restaurants: activeRestaurants.length,
    trial_restaurants: trialRestaurants.length,
    inactive_restaurants: inactiveRestaurants.length,
    mrr,
    total_calls_this_month: totalCalls,
    conversion_rate:
      restaurants.length > 0
        ? Math.round((activeRestaurants.length / restaurants.length) * 1000) / 10
        : 0,
    churn_rate: 0,
    new_restaurants_this_month: newThisMonth.length,
    setup_pending_count: setupPending.length,
    open_tickets_by_priority: {
      urgent: openTickets.filter((t) => t.priority === 'urgent').length,
      high: openTickets.filter((t) => t.priority === 'high').length,
      medium: openTickets.filter((t) => t.priority === 'medium').length,
      low: openTickets.filter((t) => t.priority === 'low').length,
    },
  }

  // Comptage des tickets ouverts par restaurant
  const ticketsPerRestaurant: Record<string, number> = {}
  openTickets.forEach((t) => {
    ticketsPerRestaurant[t.restaurant_id] = (ticketsPerRestaurant[t.restaurant_id] ?? 0) + 1
  })

  const recentRestaurants: RestaurantListItem[] = restaurants.slice(0, 5).map((r) => ({
    id: r.id,
    name: r.name,
    cuisine_type: r.cuisine_type ?? undefined,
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

  const recentTickets: SupportTicket[] = openTickets.slice(0, 5).map((t) => ({
    id: t.id,
    restaurant_id: t.restaurant_id,
    restaurant_name: restaurantNameMap[t.restaurant_id] ?? 'Restaurant inconnu',
    assigned_to: t.assigned_to ?? undefined,
    assigned_to_name: t.assigned_to ? teamMap[t.assigned_to] : undefined,
    subject: t.subject,
    status: t.status as SupportTicket['status'],
    priority: t.priority as SupportTicket['priority'],
    category: t.category as SupportTicket['category'],
    created_at: t.created_at,
    updated_at: t.updated_at,
    unread_count: 0,
  }))

  // Graphique MRR : pas de données historiques en base pour l'instant
  const mrrData: MrrDataPoint[] = []

  return (
    <div>
      <PageHeader title="Tableau de bord" description="Vue d'ensemble ZanoxIA" />

      <GlobalStatsCards stats={stats} />
      <AlertsSection stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-2">
        <MrrChart data={mrrData} />
        <ConversionFunnel stats={stats} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <RecentRestaurants restaurants={recentRestaurants} />
        <RecentTickets tickets={recentTickets} />
      </div>
    </div>
  )
}
