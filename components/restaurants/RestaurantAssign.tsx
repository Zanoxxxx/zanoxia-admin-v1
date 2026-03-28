'use client'

import { useState } from 'react'
import type { TeamMember } from '@/types/admin'
import { Toast } from '@/components/ui/Toast'
import { useToast } from '@/hooks/useToast'

interface RestaurantAssignProps {
  restaurantId: string
  currentAssignedTo?: string
  teamMembers: TeamMember[]
}

export function RestaurantAssign({ restaurantId, currentAssignedTo, teamMembers }: RestaurantAssignProps) {
  const [assignedTo, setAssignedTo] = useState(currentAssignedTo ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const { toast, showToast, dismissToast } = useToast()

  const handleChange = async (value: string) => {
    setAssignedTo(value)
    setIsSaving(true)
    try {
      const res = await fetch(`/api/admin/restaurants/${restaurantId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assigned_to: value }),
      })
      if (!res.ok) {
        const data = await res.json()
        showToast(data.error ?? 'Erreur lors de la sauvegarde', 'error')
      } else {
        showToast('Assignation enregistrée', 'success')
      }
    } catch {
      showToast('Erreur réseau', 'error')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <div>
        <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
          Assigné à
        </label>
        <select
          value={assignedTo}
          onChange={(e) => handleChange(e.target.value)}
          disabled={isSaving}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary disabled:opacity-50"
        >
          <option value="">Non assigné</option>
          {teamMembers
            .filter((m) => m.is_active && (m.role === 'support' || m.role === 'super_admin'))
            .map((m) => (
              <option key={m.id} value={m.id}>
                {m.full_name}
              </option>
            ))}
        </select>
      </div>

      {toast && (
        <Toast message={toast.message} type={toast.type} onDismiss={dismissToast} />
      )}
    </>
  )
}
