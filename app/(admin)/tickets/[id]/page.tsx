export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { TicketActions } from '@/components/tickets/TicketActions'
import { TicketConversation } from '@/components/tickets/TicketConversation'
import { createSupabaseServer } from '@/lib/supabase-server'
import type { TicketMessage, SupportTicket } from '@/types/admin'

export default async function TicketDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = createSupabaseServer()

  const [{ data: rawTicket }, { data: teamMembers }, { data: restaurant }, { data: rawMessages }] = await Promise.all([
    supabase.from('support_tickets').select('id, restaurant_id, subject, status, priority, category, created_at, updated_at, assigned_to, resolved_at').eq('id', params.id).single(),
    supabase.from('zanoxia_team').select('id, user_id, full_name, email, role, is_active, created_at'),
    supabase.from('restaurants').select('id, name').single().then(async () => {
      // Will be resolved after we have restaurant_id
      return { data: null, error: null }
    }),
    supabase.from('ticket_messages').select('id, ticket_id, sender_type, sender_id, sender_name, content, created_at, is_internal').eq('ticket_id', params.id).order('created_at', { ascending: true }),
  ])

  if (!rawTicket) notFound()

  const { data: restaurantData } = await supabase.from('restaurants').select('id, name').eq('id', rawTicket.restaurant_id).single()

  const teamMap: Record<string, string> = Object.fromEntries(
    (teamMembers ?? []).map((m) => [m.id, m.full_name]),
  )

  const ticket: SupportTicket = {
    id: rawTicket.id,
    restaurant_id: rawTicket.restaurant_id,
    restaurant_name: restaurantData?.name ?? 'Inconnu',
    assigned_to: rawTicket.assigned_to ?? undefined,
    assigned_to_name: rawTicket.assigned_to ? teamMap[rawTicket.assigned_to] : undefined,
    subject: rawTicket.subject,
    status: rawTicket.status as SupportTicket['status'],
    priority: rawTicket.priority as SupportTicket['priority'],
    category: rawTicket.category as SupportTicket['category'],
    created_at: rawTicket.created_at,
    updated_at: rawTicket.updated_at,
    unread_count: 0,
    resolved_at: rawTicket.resolved_at ?? undefined,
  }

  const messages: TicketMessage[] = (rawMessages ?? []).map((m) => ({
    id: m.id,
    ticket_id: m.ticket_id,
    sender_type: m.sender_type as TicketMessage['sender_type'],
    sender_id: m.sender_id ?? '',
    sender_name: m.sender_name ?? (m.sender_type === 'team' ? 'Équipe' : 'Restaurant'),
    content: m.content,
    created_at: m.created_at,
    is_internal: m.is_internal ?? false,
  }))

  return (
    <div className="h-full flex flex-col">
      <PageHeader
        title={ticket.subject}
        description={`${ticket.restaurant_name ?? ''} · #${ticket.id}`}
        actions={
          <Link href="/tickets">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="w-3.5 h-3.5" />
              Retour
            </Button>
          </Link>
        }
      />

      <div className="flex gap-6 flex-1 min-h-0">
        {/* Colonne gauche — Actions */}
        <div className="w-64 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <TicketActions ticket={ticket} teamMembers={teamMembers ?? []} />
          </div>
        </div>

        {/* Colonne droite — Conversation */}
        <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden min-h-[600px]">
          <TicketConversation ticketId={ticket.id} initialMessages={messages} />
        </div>
      </div>
    </div>
  )
}
