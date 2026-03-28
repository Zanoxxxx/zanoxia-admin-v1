'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { TeamMember } from '@/types/admin'
import { TeamTable } from './TeamTable'
import { InviteModal } from './InviteModal'
import { Button } from '@/components/ui/Button'

interface TeamTableWrapperProps {
  members: TeamMember[]
}

export function TeamTableWrapper({ members }: TeamTableWrapperProps) {
  const [inviteOpen, setInviteOpen] = useState(false)

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button onClick={() => setInviteOpen(true)}>
          <Plus className="w-4 h-4" />
          Inviter un membre
        </Button>
      </div>

      <TeamTable members={members} />

      <InviteModal open={inviteOpen} onOpenChange={setInviteOpen} />
    </>
  )
}
