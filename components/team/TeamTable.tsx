'use client'

import { useState } from 'react'
import type { TeamMember, TeamRole } from '@/types/admin'
import { RoleBadge } from '@/components/ui/StatusBadge'
import { Button } from '@/components/ui/Button'
import { formatDate, getInitials } from '@/lib/utils'
import { UserX, UserCheck } from 'lucide-react'

interface TeamTableProps {
  members: TeamMember[]
}

const roleOptions: { value: TeamRole; label: string }[] = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'support', label: 'Support' },
  { value: 'commercial', label: 'Commercial' },
]

export function TeamTable({ members }: TeamTableProps) {
  const [localMembers, setLocalMembers] = useState(members)
  const [saving, setSaving] = useState<string | null>(null)

  const toggleActive = async (id: string) => {
    setSaving(id)
    await new Promise((r) => setTimeout(r, 400))
    setLocalMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, is_active: !m.is_active } : m))
    )
    setSaving(null)
  }

  const changeRole = async (id: string, role: TeamRole) => {
    setSaving(id)
    await new Promise((r) => setTimeout(r, 300))
    setLocalMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, role } : m))
    )
    setSaving(null)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Membre</th>
            <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Rôle</th>
            <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Statut</th>
            <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Membre depuis</th>
            <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {localMembers.map((member) => (
            <tr key={member.id} className={`hover:bg-gray-50 transition-colors ${!member.is_active ? 'opacity-60' : ''}`}>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-semibold">{getInitials(member.full_name)}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{member.full_name}</p>
                    <p className="text-xs text-gray-400">{member.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <select
                  value={member.role}
                  onChange={(e) => changeRole(member.id, e.target.value as TeamRole)}
                  disabled={saving === member.id}
                  className="px-2 py-1 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
                >
                  {roleOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-3">
                <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                  member.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                }`}>
                  {member.is_active ? 'Actif' : 'Inactif'}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="text-xs text-gray-400">{formatDate(member.created_at)}</span>
              </td>
              <td className="px-4 py-3">
                <Button
                  variant="ghost"
                  size="sm"
                  isLoading={saving === member.id}
                  onClick={() => toggleActive(member.id)}
                  className={member.is_active ? 'text-red-500 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}
                >
                  {member.is_active ? (
                    <><UserX className="w-3.5 h-3.5" /> Désactiver</>
                  ) : (
                    <><UserCheck className="w-3.5 h-3.5" /> Réactiver</>
                  )}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
