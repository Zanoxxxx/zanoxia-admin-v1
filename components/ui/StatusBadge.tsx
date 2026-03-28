import type {
  SubscriptionTier,
  SubscriptionStatus,
  TicketStatus,
  TicketPriority,
  TicketCategory,
  TeamRole,
} from '@/types/admin'
import { clsx } from '@/lib/utils'

// --- Subscription Tier ---
const tierLabels: Record<SubscriptionTier, string> = {
  starter: 'Starter',
  growth: 'Growth',
  premium: 'Premium',
}
const tierColors: Record<SubscriptionTier, string> = {
  starter: 'bg-gray-100 text-gray-600',
  growth: 'bg-blue-100 text-blue-700',
  premium: 'bg-amber-100 text-amber-700',
}

export function TierBadge({ tier }: { tier: SubscriptionTier }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', tierColors[tier])}>
      {tierLabels[tier]}
    </span>
  )
}

// --- Subscription Status ---
const statusSubLabels: Record<SubscriptionStatus, string> = {
  active: 'Actif',
  trial: 'Essai',
  past_due: 'En retard',
  inactive: 'Inactif',
}
const statusSubColors: Record<SubscriptionStatus, string> = {
  active: 'bg-green-100 text-green-700',
  trial: 'bg-blue-100 text-blue-700',
  past_due: 'bg-orange-100 text-orange-700',
  inactive: 'bg-gray-100 text-gray-500',
}

export function SubscriptionStatusBadge({ status }: { status: SubscriptionStatus }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', statusSubColors[status])}>
      {statusSubLabels[status]}
    </span>
  )
}

// --- Ticket Status ---
const ticketStatusLabels: Record<TicketStatus, string> = {
  open: 'Ouvert',
  in_progress: 'En cours',
  waiting_customer: 'En attente',
  resolved: 'Résolu',
  closed: 'Fermé',
}
const ticketStatusColors: Record<TicketStatus, string> = {
  open: 'bg-red-100 text-red-700',
  in_progress: 'bg-orange-100 text-orange-700',
  waiting_customer: 'bg-yellow-100 text-yellow-700',
  resolved: 'bg-green-100 text-green-700',
  closed: 'bg-gray-100 text-gray-500',
}

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', ticketStatusColors[status])}>
      {ticketStatusLabels[status]}
    </span>
  )
}

// --- Ticket Priority ---
const priorityLabels: Record<TicketPriority, string> = {
  urgent: 'Urgent',
  high: 'Élevée',
  medium: 'Moyenne',
  low: 'Faible',
}
const priorityColors: Record<TicketPriority, string> = {
  urgent: 'bg-red-100 text-red-700',
  high: 'bg-orange-100 text-orange-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-gray-100 text-gray-500',
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', priorityColors[priority])}>
      {priorityLabels[priority]}
    </span>
  )
}

// --- Ticket Category ---
const categoryLabels: Record<TicketCategory, string> = {
  technical: 'Technique',
  billing: 'Facturation',
  setup: 'Setup',
  menu: 'Menu',
  feature: 'Fonctionnalité',
  other: 'Autre',
}
const categoryColors: Record<TicketCategory, string> = {
  technical: 'bg-purple-100 text-purple-700',
  billing: 'bg-red-100 text-red-700',
  setup: 'bg-blue-100 text-blue-700',
  menu: 'bg-green-100 text-green-700',
  feature: 'bg-indigo-100 text-indigo-700',
  other: 'bg-gray-100 text-gray-600',
}

export function CategoryBadge({ category }: { category: TicketCategory }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', categoryColors[category])}>
      {categoryLabels[category]}
    </span>
  )
}

// --- Team Role ---
const roleLabels: Record<TeamRole, string> = {
  super_admin: 'Super Admin',
  support: 'Support',
  commercial: 'Commercial',
}
const roleColors: Record<TeamRole, string> = {
  super_admin: 'bg-primary/10 text-primary',
  support: 'bg-blue-100 text-blue-700',
  commercial: 'bg-green-100 text-green-700',
}

export function RoleBadge({ role }: { role: TeamRole }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', roleColors[role])}>
      {roleLabels[role]}
    </span>
  )
}
