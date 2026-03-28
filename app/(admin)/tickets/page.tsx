export const dynamic = 'force-dynamic'

import { Suspense } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { TicketTable } from '@/components/tickets/TicketTable'
import { TicketFilters } from '@/components/tickets/TicketFilters'
import { createSupabaseServer } from '@/lib/supabase-server'
import type { SupportTicket, TicketStatus, TicketPriority, TicketCategory } from '@/types/admin'

interface SearchParams {
  search?: string
  status?: string
  priority?: string
  category?: string
  assigned?: string
  unread?: string
}

function filterTickets(tickets: SupportTicket[], params: SearchParams) {
  return tickets.filter((t) => {
    if (params.search) {
      const q = params.search.toLowerCase()
      if (!t.subject.toLowerCase().includes(q) && !t.restaurant_name?.toLowerCase().includes(q)) return false
    }
    if (params.status && t.status !== params.status as TicketStatus) return false
    if (params.priority && t.priority !== params.priority as TicketPriority) return false
    if (params.category && t.category !== params.category as TicketCategory) return false
    if (params.assigned === 'unassigned' && t.assigned_to) return false
    if (params.assigned && params.assigned !== 'unassigned' && t.assigned_to !== params.assigned) return false
    if (params.unread === '1' && !(t.unread_count && t.unread_count > 0)) return false
    return true
  })
}

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const supabase = createSupabaseServer()

  const [{ data: rawTickets }, { data: restaurants }, { data: teamMembers }] = await Promise.all([
    supabase
      .from('support_tickets')
      .select('id, restaurant_id, subject, status, priority, category, created_at, updated_at, assigned_to, resolved_at')
      .order('updated_at', { ascending: false }),
    supabase.from('restaurants').select('id, name'),
    supabase.from('zanoxia_team').select('id, user_id, full_name, email, role, is_active, created_at'),
  ])

  const restaurantMap: Record<string, string> = Object.fromEntries(
    (restaurants ?? []).map((r) => [r.id, r.name]),
  )
  const teamMap: Record<string, string> = Object.fromEntries(
    (teamMembers ?? []).map((m) => [m.id, m.full_name]),
  )

  const allTickets: SupportTicket[] = (rawTickets ?? []).map((t) => ({
    id: t.id,
    restaurant_id: t.restaurant_id,
    restaurant_name: restaurantMap[t.restaurant_id] ?? 'Inconnu',
    assigned_to: t.assigned_to ?? undefined,
    assigned_to_name: t.assigned_to ? teamMap[t.assigned_to] : undefined,
    subject: t.subject,
    status: t.status as SupportTicket['status'],
    priority: t.priority as SupportTicket['priority'],
    category: t.category as SupportTicket['category'],
    created_at: t.created_at,
    updated_at: t.updated_at,
    unread_count: 0,
    resolved_at: t.resolved_at ?? undefined,
  }))

  const filtered = filterTickets(allTickets, searchParams)
  const openCount = allTickets.filter((t) => t.status === 'open').length
  const urgentCount = allTickets.filter((t) => t.priority === 'urgent' && t.status !== 'closed').length

  return (
    <div>
      <PageHeader
        title="Tickets de support"
        description={`${openCount} ouverts${urgentCount > 0 ? ` · ${urgentCount} urgents` : ''}`}
      />

      <Suspense>
        <TicketFilters teamMembers={teamMembers ?? []} />
      </Suspense>

      <div className="text-xs text-gray-400 mb-2 px-1">
        {filtered.length} résultat{filtered.length !== 1 ? 's' : ''}
      </div>

      <TicketTable tickets={filtered} />
    </div>
  )
}
