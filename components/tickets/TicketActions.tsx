'use client'

import { useState } from 'react'
import type { SupportTicket, TicketStatus, TicketPriority, TicketCategory, TeamMember } from '@/types/admin'
import { Button } from '@/components/ui/Button'
import { Toast } from '@/components/ui/Toast'
import { useToast } from '@/hooks/useToast'
import { CheckCircle, XCircle, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { formatDateTime } from '@/lib/utils'

interface TicketActionsProps {
  ticket: SupportTicket
  teamMembers: TeamMember[]
}

const statusOptions: { value: TicketStatus; label: string }[] = [
  { value: 'open', label: 'Ouvert' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'waiting_customer', label: 'En attente client' },
  { value: 'resolved', label: 'Résolu' },
  { value: 'closed', label: 'Fermé' },
]

const priorityOptions: { value: TicketPriority; label: string }[] = [
  { value: 'urgent', label: 'Urgent' },
  { value: 'high', label: 'Élevée' },
  { value: 'medium', label: 'Moyenne' },
  { value: 'low', label: 'Faible' },
]

const categoryOptions: { value: TicketCategory; label: string }[] = [
  { value: 'technical', label: 'Technique' },
  { value: 'billing', label: 'Facturation' },
  { value: 'setup', label: 'Setup' },
  { value: 'menu', label: 'Menu' },
  { value: 'feature', label: 'Fonctionnalité' },
  { value: 'other', label: 'Autre' },
]

export function TicketActions({ ticket, teamMembers }: TicketActionsProps) {
  const [status, setStatus] = useState<TicketStatus>(ticket.status)
  const [priority, setPriority] = useState<TicketPriority>(ticket.priority)
  const [category, setCategory] = useState<TicketCategory>(ticket.category)
  const [assignedTo, setAssignedTo] = useState(ticket.assigned_to ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const { toast, showToast, dismissToast } = useToast()

  const handleChange = async (updates: Record<string, string>) => {
    setIsSaving(true)
    try {
      const res = await fetch(`/api/admin/tickets/${ticket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      if (!res.ok) {
        const data = await res.json()
        showToast(data.error ?? 'Erreur lors de la sauvegarde', 'error')
      } else {
        showToast('Modifications enregistrées', 'success')
      }
    } catch {
      showToast('Erreur réseau', 'error')
    } finally {
      setIsSaving(false)
    }
  }

  const handleStatusChange = (val: TicketStatus) => {
    setStatus(val)
    handleChange({ status: val })
  }
  const handlePriorityChange = (val: TicketPriority) => {
    setPriority(val)
    handleChange({ priority: val })
  }
  const handleCategoryChange = (val: TicketCategory) => {
    setCategory(val)
    handleChange({ category: val })
  }
  const handleAssignChange = (val: string) => {
    setAssignedTo(val)
    handleChange({ assigned_to: val })
  }

  const isResolved = status === 'resolved' || status === 'closed'

  return (
    <>
      <div className="space-y-4">
        {/* Statut */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Statut</label>
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value as TicketStatus)}
            disabled={isSaving}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {statusOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Priorité */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Priorité</label>
          <select
            value={priority}
            onChange={(e) => handlePriorityChange(e.target.value as TicketPriority)}
            disabled={isSaving}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {priorityOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Catégorie */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Catégorie</label>
          <select
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value as TicketCategory)}
            disabled={isSaving}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {categoryOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Restaurant */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Restaurant</label>
          <Link
            href={`/restaurants/${ticket.restaurant_id}`}
            className="text-sm text-primary hover:text-primary-dark font-medium"
          >
            {ticket.restaurant_name ?? ticket.restaurant_id}
          </Link>
        </div>

        {/* Assigné à */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Assigné à</label>
          <select
            value={assignedTo}
            onChange={(e) => handleAssignChange(e.target.value)}
            disabled={isSaving}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="">Non assigné</option>
            {teamMembers.filter((m) => m.is_active).map((m) => (
              <option key={m.id} value={m.id}>{m.full_name}</option>
            ))}
          </select>
        </div>

        {/* Dates */}
        <div className="text-xs text-gray-400 space-y-1 pt-2 border-t border-gray-100">
          <div className="flex justify-between">
            <span>Créé</span>
            <span>{formatDateTime(ticket.created_at)}</span>
          </div>
          <div className="flex justify-between">
            <span>Mis à jour</span>
            <span>{formatDateTime(ticket.updated_at)}</span>
          </div>
          {ticket.resolved_at && (
            <div className="flex justify-between">
              <span>Résolu</span>
              <span>{formatDateTime(ticket.resolved_at)}</span>
            </div>
          )}
        </div>

        {/* Actions rapides */}
        <div className="space-y-2 pt-2">
          {!isResolved && (
            <Button
              variant="secondary"
              size="sm"
              className="w-full justify-center"
              onClick={() => handleStatusChange('resolved')}
              disabled={isSaving}
            >
              <CheckCircle className="w-3.5 h-3.5 text-green-600" />
              Résoudre
            </Button>
          )}
          {status !== 'closed' && (
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-center text-gray-500"
              onClick={() => handleStatusChange('closed')}
              disabled={isSaving}
            >
              <XCircle className="w-3.5 h-3.5" />
              Fermer
            </Button>
          )}
          {isResolved && (
            <Button
              variant="secondary"
              size="sm"
              className="w-full justify-center"
              onClick={() => handleStatusChange('open')}
              disabled={isSaving}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Rouvrir
            </Button>
          )}
        </div>
      </div>

      {toast && (
        <Toast message={toast.message} type={toast.type} onDismiss={dismissToast} />
      )}
    </>
  )
}
