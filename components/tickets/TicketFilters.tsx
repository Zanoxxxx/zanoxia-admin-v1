'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { Search, X } from 'lucide-react'
import type { TeamMember } from '@/types/admin'

interface TicketFiltersProps {
  teamMembers: TeamMember[]
}

export function TicketFilters({ teamMembers }: TicketFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
      router.push(`/tickets?${params.toString()}`)
    },
    [router, searchParams]
  )

  const resetFilters = () => router.push('/tickets')
  const hasFilters = searchParams.toString().length > 0

  return (
    <div className="flex flex-wrap items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4">
      <div className="relative flex-1 min-w-48">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Sujet ou restaurant..."
          defaultValue={searchParams.get('search') ?? ''}
          onChange={(e) => updateFilter('search', e.target.value)}
          className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        />
      </div>

      <select
        value={searchParams.get('status') ?? ''}
        onChange={(e) => updateFilter('status', e.target.value)}
        className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
      >
        <option value="">Tous les statuts</option>
        <option value="open">Ouvert</option>
        <option value="in_progress">En cours</option>
        <option value="waiting_customer">En attente</option>
        <option value="resolved">Résolu</option>
        <option value="closed">Fermé</option>
      </select>

      <select
        value={searchParams.get('priority') ?? ''}
        onChange={(e) => updateFilter('priority', e.target.value)}
        className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
      >
        <option value="">Toutes priorités</option>
        <option value="urgent">Urgent</option>
        <option value="high">Élevée</option>
        <option value="medium">Moyenne</option>
        <option value="low">Faible</option>
      </select>

      <select
        value={searchParams.get('category') ?? ''}
        onChange={(e) => updateFilter('category', e.target.value)}
        className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
      >
        <option value="">Toutes catégories</option>
        <option value="technical">Technique</option>
        <option value="billing">Facturation</option>
        <option value="setup">Setup</option>
        <option value="menu">Menu</option>
        <option value="feature">Fonctionnalité</option>
        <option value="other">Autre</option>
      </select>

      <select
        value={searchParams.get('assigned') ?? ''}
        onChange={(e) => updateFilter('assigned', e.target.value)}
        className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
      >
        <option value="">Tous les assignés</option>
        <option value="unassigned">Non assigné</option>
        {teamMembers.filter((m) => m.is_active).map((m) => (
          <option key={m.id} value={m.id}>{m.full_name}</option>
        ))}
      </select>

      <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
        <input
          type="checkbox"
          checked={searchParams.get('unread') === '1'}
          onChange={(e) => updateFilter('unread', e.target.checked ? '1' : '')}
          className="rounded text-primary"
        />
        Non lus seulement
      </label>

      {hasFilters && (
        <button
          onClick={resetFilters}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          Réinitialiser
        </button>
      )}
    </div>
  )
}
