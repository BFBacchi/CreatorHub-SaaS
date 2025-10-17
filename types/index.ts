export * from './database'

export interface User {
  id: string
  email: string
  role: 'creator' | 'subscriber'
  created_at: string
  updated_at: string
}

export interface CreatorProfile {
  id: string
  user_id: string
  display_name: string
  bio: string | null
  slug: string
  avatar_url: string | null
  banner_url: string | null
  created_at: string
  updated_at: string
}

export interface Post {
  id: string
  creator_id: string
  title: string
  content_url: string
  type: 'video' | 'pdf' | 'image' | 'text'
  description: string | null
  is_premium: boolean
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: string
  subscriber_id: string
  creator_id: string
  stripe_customer_id: string
  stripe_subscription_id: string
  status: 'active' | 'canceled' | 'past_due' | 'unpaid'
  plan_type: 'monthly' | 'yearly'
  created_at: string
  updated_at: string
}

export interface Analytics {
  id: string
  creator_id: string
  views: number
  subscribers_count: number
  revenue: number
  updated_at: string
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface StripeWebhookEvent {
  id: string
  type: string
  data: {
    object: any
  }
}