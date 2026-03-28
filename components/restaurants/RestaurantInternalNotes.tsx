'use client'

import { useState } from 'react'
import { Save } from 'lucide-react'
import { Button } from '@/components/ui/Button'

interface RestaurantInternalNotesProps {
  restaurantId: string
  initialNotes?: string
}

export function RestaurantInternalNotes({ restaurantId, initialNotes }: RestaurantInternalNotesProps) {
  const [notes, setNotes] = useState(initialNotes ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const res = await fetch(`/api/admin/restaurants/${restaurantId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ internal_notes: notes }),
      })
      if (res.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          Notes internes
        </label>
        <span className="text-xs text-amber-600 font-medium bg-amber-50 px-1.5 py-0.5 rounded">Équipe uniquement</span>
      </div>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={4}
        placeholder="Ajouter des notes internes sur ce restaurant..."
        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
      />
      <div className="flex justify-end mt-2">
        <Button
          size="sm"
          variant={saved ? 'secondary' : 'primary'}
          onClick={handleSave}
          isLoading={isSaving}
        >
          <Save className="w-3.5 h-3.5" />
          {saved ? 'Sauvegardé !' : 'Sauvegarder'}
        </Button>
      </div>
    </div>
  )
}
