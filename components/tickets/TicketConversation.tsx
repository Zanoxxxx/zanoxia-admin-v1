'use client'

import { useState, useEffect, useRef } from 'react'
import { Send, Lock } from 'lucide-react'
import type { TicketMessage } from '@/types/admin'
import { formatDateTime, getInitials } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

interface TicketConversationProps {
  ticketId: string
  initialMessages: TicketMessage[]
}

const mockInitialMessages: TicketMessage[] = [
  {
    id: 'msg-1',
    ticket_id: '',
    sender_type: 'restaurant',
    sender_id: 'rest-1',
    sender_name: 'Le Kebab du Coin',
    content: 'Bonjour, notre agent IA ne répond plus depuis hier soir 22h. Quand un client appelle, ça sonne dans le vide. Pouvez-vous vérifier ?',
    is_internal: false,
    created_at: '2026-03-28T10:00:00.000Z',
  },
  {
    id: 'msg-2',
    ticket_id: '',
    sender_type: 'team',
    sender_id: 'team-1',
    sender_name: 'Marie Dupont',
    content: 'Bonjour, je regarde ça immédiatement. Pouvez-vous me confirmer le numéro de téléphone utilisé pour les appels entrants ?',
    is_internal: false,
    created_at: '2026-03-28T10:30:00.000Z',
  },
  {
    id: 'msg-3',
    ticket_id: '',
    sender_type: 'team',
    sender_id: 'team-1',
    sender_name: 'Marie Dupont',
    content: 'J\'ai regardé côté Vapi, il y a une erreur de webhook depuis hier 21h45. Je contacte le support Vapi.',
    is_internal: true,
    created_at: '2026-03-28T11:00:00.000Z',
  },
  {
    id: 'msg-4',
    ticket_id: '',
    sender_type: 'restaurant',
    sender_id: 'rest-1',
    sender_name: 'Le Kebab du Coin',
    content: 'Le numéro c\'est le +33 7 XX XX XX XX. On a perdu plusieurs appels ce matin, c\'est vraiment urgent.',
    is_internal: false,
    created_at: '2026-03-28T12:00:00.000Z',
  },
]

export function TicketConversation({ ticketId, initialMessages }: TicketConversationProps) {
  const [localMessages, setLocalMessages] = useState<TicketMessage[]>(initialMessages)
  const [content, setContent] = useState('')
  const [isInternal, setIsInternal] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [localMessages])

  const handleSend = async () => {
    if (!content.trim()) return
    setIsSending(true)

    try {
      const res = await fetch(`/api/admin/tickets/${ticketId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim(), is_internal: isInternal }),
      })

      if (!res.ok) throw new Error('Erreur envoi')

      const saved: TicketMessage = await res.json()
      setLocalMessages((prev) => [...prev, { ...saved, sender_name: saved.sender_name ?? 'Vous' }])
      setContent('')
    } catch {
      alert('Erreur lors de l\'envoi du message')
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {localMessages.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-12">Aucun message pour ce ticket</p>
        )}
        {localMessages.map((msg) => {
          const isTeam = msg.sender_type === 'team'
          return (
            <div key={msg.id} className={`flex gap-2.5 ${isTeam ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-semibold ${
                isTeam ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                {getInitials(msg.sender_name)}
              </div>
              <div className={`max-w-[75%] ${isTeam ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                <p className={`text-xs text-gray-400 ${isTeam ? 'text-right' : 'text-left'}`}>
                  {msg.sender_name}
                </p>
                <div
                  className={`px-3.5 py-2.5 rounded-2xl text-sm ${
                    msg.is_internal
                      ? 'bg-amber-50 border border-amber-200 text-amber-900'
                      : isTeam
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {msg.is_internal && (
                    <div className="flex items-center gap-1 text-xs font-medium text-amber-700 mb-1.5">
                      <Lock className="w-3 h-3" />
                      Note interne
                    </div>
                  )}
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
                <p className="text-xs text-gray-300" suppressHydrationWarning>{formatDateTime(msg.created_at)}</p>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Zone de réponse */}
      <div className={`border-t p-4 ${isInternal ? 'bg-amber-50 border-amber-200' : 'bg-white border-gray-200'}`}>
        {/* Toggle interne */}
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() => setIsInternal(false)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              !isInternal ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Réponse client
          </button>
          <button
            onClick={() => setIsInternal(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              isInternal ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Lock className="w-3 h-3" />
            Note interne
          </button>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={3}
          placeholder={isInternal ? 'Note interne (visible équipe uniquement)...' : 'Répondre au client...'}
          className={`w-full px-3 py-2.5 border rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 ${
            isInternal ? 'border-amber-300 bg-amber-50/50 focus:border-amber-400' : 'border-gray-200 bg-white focus:border-primary'
          }`}
        />

        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-gray-400">Ctrl+Entrée pour envoyer</p>
          <Button
            size="sm"
            variant={isInternal ? 'secondary' : 'primary'}
            onClick={handleSend}
            isLoading={isSending}
            disabled={!content.trim()}
          >
            <Send className="w-3.5 h-3.5" />
            {isInternal ? 'Ajouter note' : 'Envoyer'}
          </Button>
        </div>
      </div>
    </div>
  )
}
