export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import Link from 'next/link'
import * as Tabs from '@radix-ui/react-tabs'
import { ArrowLeft, ExternalLink, Phone, MapPin, Calendar, CheckCircle2 } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card } from '@/components/ui/Card'
import { TierBadge, SubscriptionStatusBadge } from '@/components/ui/StatusBadge'
import { SetupBadge } from '@/components/restaurants/SetupBadge'
import { RestaurantInternalNotes } from '@/components/restaurants/RestaurantInternalNotes'
import { RestaurantAssign } from '@/components/restaurants/RestaurantAssign'
import { createSupabaseServer } from '@/lib/supabase-server'
import { formatDate, formatDateTime, formatEuros } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { TicketStatusBadge, PriorityBadge } from '@/components/ui/StatusBadge'

const outcomeLabels: Record<string, string> = {
  reservation_created: '📅 Réservation',
  order_created: '📦 Commande',
  info_provided: 'ℹ️ Information',
  transferred: '📞 Transfert',
  no_answer: '❌ Sans réponse',
  out_of_scope: '🤷 Hors sujet',
}

export default async function RestaurantDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = createSupabaseServer()

  const [
    { data: restaurant },
    { data: restaurantTicketsRaw },
    { data: callLogsRaw },
    { data: reservationsRaw },
    { data: teamMembers },
  ] = await Promise.all([
    supabase.from('restaurants').select('*').eq('id', params.id).single(),
    supabase.from('support_tickets').select('id, subject, status, priority, category, created_at, updated_at, assigned_to').eq('restaurant_id', params.id).order('created_at', { ascending: false }),
    supabase.from('call_logs').select('id, started_at, duration_seconds, outcome, customer_phone, transcript').eq('restaurant_id', params.id).order('started_at', { ascending: false }).limit(20),
    supabase.from('reservations').select('id, customer_name, party_size, reservation_date, reservation_time, status, notes').eq('restaurant_id', params.id).order('reservation_date', { ascending: false }).limit(20),
    supabase.from('zanoxia_team').select('id, user_id, full_name, email, role, is_active, created_at'),
  ])

  if (!restaurant) notFound()

  const restaurantTickets = restaurantTicketsRaw ?? []
  const callLogs = callLogsRaw ?? []
  const reservations = reservationsRaw ?? []
  const teamMembersList = teamMembers ?? []

  const planPrices: Record<string, number> = { starter: 79, growth: 149, premium: 249 }
  const mrr = planPrices[restaurant.subscription_tier] ?? 0

  return (
    <div>
      <PageHeader
        title={restaurant.name}
        description={restaurant.cuisine_type}
        actions={
          <Link href="/restaurants">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="w-3.5 h-3.5" />
              Retour
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne gauche */}
        <div className="space-y-4">
          {/* Infos restaurant */}
          <Card title="Informations">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone className="w-4 h-4 text-gray-400" />
                <span>{restaurant.phone ?? '—'}</span>
              </div>
              {restaurant.address && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span>{restaurant.address}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>Inscrit le {formatDate(restaurant.created_at)}</span>
              </div>
            </div>
          </Card>

          {/* Abonnement */}
          <Card title="Abonnement">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Plan</span>
                <TierBadge tier={restaurant.subscription_tier} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Statut</span>
                <SubscriptionStatusBadge status={restaurant.subscription_status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">MRR</span>
                <span className="text-sm font-semibold text-gray-900">{formatEuros(mrr)}</span>
              </div>
              {restaurant.trial_ends_at && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Trial jusqu&apos;au</span>
                  <span className="text-sm text-gray-700">{formatDate(restaurant.trial_ends_at)}</span>
                </div>
              )}
              {restaurant.stripe_customer_id && (
                <a
                  href={`https://dashboard.stripe.com/customers/${restaurant.stripe_customer_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-primary hover:text-primary-dark font-medium mt-2"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Voir dans Stripe
                </a>
              )}
            </div>
          </Card>

          {/* Appels */}
          <Card title="Appels ce mois">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Utilisés</span>
                <span className="text-sm font-semibold text-gray-900">
                  {restaurant.monthly_calls_used}/{restaurant.monthly_calls_included}
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full"
                  style={{
                    width: `${Math.min(
                      (restaurant.monthly_calls_used / restaurant.monthly_calls_included) * 100,
                      100
                    )}%`,
                  }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-1.5">
                {Math.round((restaurant.monthly_calls_used / restaurant.monthly_calls_included) * 100)}% du forfait utilisé
              </p>
            </div>
          </Card>

          {/* Setup */}
          <Card title="Setup">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Statut</span>
                <SetupBadge
                  setupRequestedAt={restaurant.setup_requested_at}
                  setupCompletedAt={restaurant.setup_completed_at}
                />
              </div>
              {!restaurant.setup_completed_at && restaurant.setup_requested_at && (
                <Button variant="primary" size="sm" className="w-full">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Marquer setup complété
                </Button>
              )}
            </div>
          </Card>

          {/* Assigné à */}
          <Card>
            <RestaurantAssign
              restaurantId={restaurant.id}
              currentAssignedTo={restaurant.assigned_to}
              teamMembers={teamMembersList}
            />
          </Card>

          {/* Notes internes */}
          <Card>
            <RestaurantInternalNotes
              restaurantId={restaurant.id}
              initialNotes={restaurant.internal_notes}
            />
          </Card>
        </div>

        {/* Colonne droite — Onglets */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <Tabs.Root defaultValue="tickets" className="w-full">
              <Tabs.List className="flex border-b border-gray-200 overflow-x-auto">
                {[
                  { value: 'tickets', label: `Tickets (${restaurantTickets.length})` },

                  { value: 'calls', label: 'Appels' },
                  { value: 'reservations', label: 'Réservations' },
                  { value: 'orders', label: 'Commandes' },
                  { value: 'billing', label: 'Facturation' },
                ].map((tab) => (
                  <Tabs.Trigger
                    key={tab.value}
                    value={tab.value}
                    className="px-4 py-3 text-sm font-medium text-gray-500 border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary whitespace-nowrap flex-shrink-0 transition-colors"
                  >
                    {tab.label}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>

              {/* Tickets */}
              <Tabs.Content value="tickets" className="p-4">
                {restaurantTickets.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-8">Aucun ticket</p>
                ) : (
                  <div className="space-y-2">
                    {restaurantTickets.map((t) => (
                      <Link
                        key={t.id}
                        href={`/tickets/${t.id}`}
                        className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">{t.subject}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {formatDateTime(t.created_at)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                          <PriorityBadge priority={t.priority} />
                          <TicketStatusBadge status={t.status} />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </Tabs.Content>

              {/* Appels */}
              <Tabs.Content value="calls" className="p-4">
                {callLogs.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-8">Aucun appel enregistré</p>
                ) : (
                <div className="space-y-2">
                  {callLogs.map((call) => (
                    <details key={call.id} className="border border-gray-100 rounded-lg overflow-hidden">
                      <summary className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 list-none">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-medium text-gray-500">
                            {call.duration_seconds ? `${Math.floor(call.duration_seconds / 60)}m ${call.duration_seconds % 60}s` : '—'}
                          </span>
                          <span className="text-xs text-gray-600">{call.customer_phone}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">
                            {outcomeLabels[call.outcome] ?? call.outcome}
                          </span>
                          <span className="text-xs text-gray-400">
                            {formatDateTime(call.started_at)}
                          </span>
                        </div>
                      </summary>
                      {call.transcript && (
                      <div className="px-3 pb-3 pt-2 bg-gray-50 border-t border-gray-100">
                        <p className="text-xs text-gray-600 italic">&quot;{call.transcript}&quot;</p>
                      </div>
                      )}
                    </details>
                  ))}
                </div>
                )}
              </Tabs.Content>

              {/* Réservations */}
              <Tabs.Content value="reservations" className="p-4">
                {reservations.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-8">Aucune réservation</p>
                ) : (
                <div className="space-y-2">
                  {reservations.map((r) => (
                    <div key={r.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-800">{r.customer_name}</p>
                        <p className="text-xs text-gray-400">
                          {r.reservation_date} à {r.reservation_time} · {r.party_size} pers.
                        </p>
                      </div>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                        r.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                        r.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        r.status === 'cancelled' ? 'bg-red-100 text-red-600' :
                        'bg-gray-100 text-gray-500'
                      }`}>
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
                )}
              </Tabs.Content>

              {/* Commandes */}
              <Tabs.Content value="orders" className="p-4">
                <p className="text-sm text-gray-400 text-center py-8">
                  Commandes disponibles sur plan Growth/Premium — bientôt disponible
                </p>
              </Tabs.Content>

              {/* Facturation */}
              <Tabs.Content value="billing" className="p-4">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-0.5">Plan actuel</p>
                      <TierBadge tier={restaurant.subscription_tier} />
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-0.5">MRR</p>
                      <p className="text-sm font-bold text-gray-900">{formatEuros(mrr)}/mois</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-0.5">Statut</p>
                      <SubscriptionStatusBadge status={restaurant.subscription_status} />
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-0.5">Stripe Customer ID</p>
                      <p className="text-xs font-mono text-gray-700 truncate">{restaurant.stripe_customer_id ?? '—'}</p>
                    </div>
                    {restaurant.trial_ends_at && (
                      <div className="p-3 bg-yellow-50 rounded-lg col-span-2 border border-yellow-200">
                        <p className="text-xs text-yellow-700 mb-0.5 font-medium">Période d&apos;essai</p>
                        <p className="text-sm font-semibold text-yellow-900">
                          Fin le {formatDate(restaurant.trial_ends_at)}
                          {' '}
                          <span className="text-xs font-normal text-yellow-700">
                            ({Math.max(0, Math.ceil((new Date(restaurant.trial_ends_at).getTime() - Date.now()) / 86400000))} j restants)
                          </span>
                        </p>
                      </div>
                    )}
                  </div>
                  {restaurant.stripe_customer_id && (
                    <a
                      href={`https://dashboard.stripe.com/customers/${restaurant.stripe_customer_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary-dark font-medium"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Ouvrir dans Stripe Dashboard
                    </a>
                  )}
                </div>
              </Tabs.Content>
            </Tabs.Root>
          </div>
        </div>
      </div>
    </div>
  )
}
