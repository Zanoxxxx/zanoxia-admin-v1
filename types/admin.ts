export type TeamRole = 'super_admin' | 'support' | 'commercial'
export type SubscriptionTier = 'starter' | 'growth' | 'premium'
export type SubscriptionStatus = 'active' | 'inactive' | 'trial' | 'past_due'
export type TicketStatus = 'open' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed'
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent'
export type TicketCategory = 'technical' | 'billing' | 'setup' | 'menu' | 'feature' | 'other'

export interface TeamMember {
  id: string
  user_id: string
  email: string
  full_name: string
  role: TeamRole
  is_active: boolean
  created_at: string
}

export interface RestaurantListItem {
  id: string
  name: string
  cuisine_type?: string
  subscription_tier: SubscriptionTier
  subscription_status: SubscriptionStatus
  monthly_calls_used: number
  monthly_calls_included: number
  trial_ends_at?: string
  setup_requested_at?: string
  setup_completed_at?: string
  assigned_to?: string
  assigned_to_name?: string
  open_tickets_count: number
  created_at: string
}

export interface RestaurantProfile extends RestaurantListItem {
  phone: string
  address?: string
  stripe_customer_id?: string
  stripe_subscription_id?: string
  vapi_assistant_id?: string
  agent_phone_number?: string
  google_calendar_token?: Record<string, unknown>
  internal_notes?: string
  agent_config?: {
    agent_name: string
    is_active: boolean
    voice_id: string
    welcome_message?: string
    max_items_per_order: number
    max_order_price: number
    active_hours?: Record<string, unknown>
    average_ticket: number
  }
}

export interface SupportTicket {
  id: string
  restaurant_id: string
  restaurant_name?: string
  assigned_to?: string
  assigned_to_name?: string
  subject: string
  status: TicketStatus
  priority: TicketPriority
  category: TicketCategory
  created_at: string
  updated_at: string
  resolved_at?: string
  unread_count?: number
}

export interface TicketMessage {
  id: string
  ticket_id: string
  sender_type: 'restaurant' | 'team'
  sender_id: string
  sender_name: string
  content: string
  is_internal: boolean
  created_at: string
}

export interface FaqCategory {
  id: string
  name: string
  icon?: string
  position: number
}

export interface FaqArticle {
  id: string
  category_id?: string
  category_name?: string
  title: string
  content: string
  is_published: boolean
  helpful_yes: number
  helpful_no: number
  position: number
  created_at: string
  updated_at: string
}

export interface GlobalStats {
  total_restaurants: number
  active_restaurants: number
  trial_restaurants: number
  inactive_restaurants: number
  mrr: number
  total_calls_this_month: number
  conversion_rate: number
  churn_rate: number
  new_restaurants_this_month: number
  setup_pending_count: number
  open_tickets_by_priority: {
    urgent: number
    high: number
    medium: number
    low: number
  }
}

export interface CallLog {
  id: string
  restaurant_id: string
  vapi_call_id?: string
  started_at: string
  ended_at?: string
  duration_seconds?: number
  outcome?: 'reservation_created' | 'order_created' | 'info_provided' | 'transferred' | 'no_answer' | 'out_of_scope'
  transcript?: string
  customer_phone?: string
  created_at: string
}

export interface Reservation {
  id: string
  restaurant_id: string
  customer_name: string
  customer_phone: string
  party_size: number
  reservation_date: string
  reservation_time: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  notes?: string
  created_at: string
}

export interface Order {
  id: string
  restaurant_id: string
  customer_name: string
  customer_phone: string
  order_type: 'pickup' | 'delivery'
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled'
  total_price: number
  estimated_ready_at?: string
  delivery_address?: string
  notes?: string
  created_at: string
}

export interface MenuCategory {
  id: string
  restaurant_id: string
  name: string
  position: number
  is_active: boolean
  items_count?: number
}

export interface MrrDataPoint {
  month: string
  mrr: number
  restaurants: number
}
