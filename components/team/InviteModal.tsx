'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import type { TeamRole } from '@/types/admin'

const schema = z.object({
  email: z.string().email('Email invalide'),
  full_name: z.string().min(2, 'Nom requis'),
  role: z.enum(['super_admin', 'support', 'commercial']),
})

type FormData = z.infer<typeof schema>

interface InviteModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const roleOptions: { value: TeamRole; label: string }[] = [
  { value: 'support', label: 'Support' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'super_admin', label: 'Super Admin' },
]

export function InviteModal({ open, onOpenChange }: InviteModalProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'support' },
  })

  const onSubmit = async (data: FormData) => {
    setIsSaving(true)
    // En production : POST /api/admin/team/invite
    await new Promise((r) => setTimeout(r, 700))
    console.log('Invité', data)
    setIsSaving(false)
    setSuccess(true)
    setTimeout(() => {
      setSuccess(false)
      reset()
      onOpenChange(false)
    }, 1500)
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Inviter un membre"
      description="Le membre recevra un email pour créer son compte."
    >
      {success ? (
        <div className="text-center py-6">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-green-600 text-xl">✓</span>
          </div>
          <p className="text-sm font-medium text-gray-800">Invitation envoyée !</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Adresse email"
            type="email"
            placeholder="prenom.nom@zanoxia.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Nom complet"
            placeholder="Prénom Nom"
            error={errors.full_name?.message}
            {...register('full_name')}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Rôle</label>
            <select
              {...register('role')}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            >
              {roleOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
            >
              Annuler
            </Button>
            <Button type="submit" isLoading={isSaving}>
              Envoyer l&apos;invitation
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
