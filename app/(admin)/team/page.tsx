export const dynamic = 'force-dynamic'

import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { PageHeader } from '@/components/layout/PageHeader'
import { TeamTableWrapper } from '@/components/team/TeamTableWrapper'
import { createSupabaseServer } from '@/lib/supabase-server'

export default async function TeamPage() {
  const session = await getServerSession(authOptions)
  const userRole = (session?.user as { role?: string })?.role

  if (userRole !== 'super_admin') {
    redirect('/dashboard')
  }

  const supabase = createSupabaseServer()
  const { data: teamMembers } = await supabase
    .from('zanoxia_team')
    .select('id, user_id, email, full_name, role, is_active, created_at')
    .order('created_at', { ascending: true })

  const members = teamMembers ?? []

  return (
    <div>
      <PageHeader
        title="Équipe ZanoxIA"
        description={`${members.filter((m) => m.is_active).length} membres actifs`}
      />
      <TeamTableWrapper members={members} />
    </div>
  )
}
