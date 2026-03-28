import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createSupabaseServer } from '@/lib/supabase-server'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const supabase = createSupabaseServer()
  const { content, is_internal } = await request.json()

  if (!content?.trim()) {
    return NextResponse.json({ error: 'Contenu requis' }, { status: 400 })
  }

  const teamSession = session as { user: { name?: string; email?: string; teamId?: string } }

  const { data, error } = await supabase
    .from('ticket_messages')
    .insert({
      ticket_id: params.id,
      sender_type: 'team',
      sender_id: teamSession.user?.teamId ?? teamSession.user?.email ?? 'team',
      sender_name: teamSession.user?.name ?? 'Équipe',
      content: content.trim(),
      is_internal: is_internal ?? false,
    })
    .select('id, ticket_id, sender_type, sender_id, sender_name, content, is_internal, created_at')
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Mettre à jour updated_at du ticket
  await supabase
    .from('support_tickets')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', params.id)

  return NextResponse.json(data)
}
