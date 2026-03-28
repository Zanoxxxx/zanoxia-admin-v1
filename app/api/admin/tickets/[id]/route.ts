import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase-server'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createSupabaseServer()
  const body = await request.json()

  const allowed = ['status', 'priority', 'category', 'assigned_to']
  const updates: Record<string, string | null> = { updated_at: new Date().toISOString() }

  for (const key of allowed) {
    if (key in body) {
      updates[key] = body[key] === '' ? null : body[key]
    }
  }

  // Automatically set resolved_at when status becomes resolved
  if (body.status === 'resolved' && !('resolved_at' in updates)) {
    updates['resolved_at'] = new Date().toISOString()
  }

  const { error } = await supabase
    .from('support_tickets')
    .update(updates)
    .eq('id', params.id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
