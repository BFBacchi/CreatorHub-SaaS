export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          role: 'creator' | 'subscriber'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          role?: 'creator' | 'subscriber'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          role?: 'creator' | 'subscriber'
          created_at?: string
          updated_at?: string
        }
      }
      creator_profiles: {
        Row: {
          id: string
          user_id: string
          display_name: string
          bio: string | null
          slug: string
          avatar_url: string | null
          banner_url: string | null
          stripe_account_id: string | null
          subscription_price: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          display_name: string
          bio?: string | null
          slug: string
          avatar_url?: string | null
          banner_url?: string | null
          stripe_account_id?: string | null
          subscription_price?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          display_name?: string
          bio?: string | null
          slug?: string
          avatar_url?: string | null
          banner_url?: string | null
          stripe_account_id?: string | null
          subscription_price?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          creator_id: string
          title: string
          content: string | null
          content_url: string | null
          type: 'text' | 'video' | 'audio' | 'pdf' | 'image'
          is_premium: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          creator_id: string
          title: string
          content?: string | null
          content_url?: string | null
          type: 'text' | 'video' | 'audio' | 'pdf' | 'image'
          is_premium?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          creator_id?: string
          title?: string
          content?: string | null
          content_url?: string | null
          type?: 'text' | 'video' | 'audio' | 'pdf' | 'image'
          is_premium?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          subscriber_id: string
          creator_id: string
          stripe_customer_id: string
          stripe_subscription_id: string
          status: 'active' | 'canceled' | 'past_due' | 'unpaid'
          plan_type: 'monthly' | 'yearly'
          current_period_start: string
          current_period_end: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          subscriber_id: string
          creator_id: string
          stripe_customer_id: string
          stripe_subscription_id: string
          status?: 'active' | 'canceled' | 'past_due' | 'unpaid'
          plan_type: 'monthly' | 'yearly'
          current_period_start: string
          current_period_end: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          subscriber_id?: string
          creator_id?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          status?: 'active' | 'canceled' | 'past_due' | 'unpaid'
          plan_type?: 'monthly' | 'yearly'
          current_period_start?: string
          current_period_end?: string
          created_at?: string
          updated_at?: string
        }
      }
      analytics: {
        Row: {
          id: string
          creator_id: string
          views: number
          subscribers_count: number
          revenue: number
          period_start: string
          period_end: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          creator_id: string
          views?: number
          subscribers_count?: number
          revenue?: number
          period_start: string
          period_end: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          creator_id?: string
          views?: number
          subscribers_count?: number
          revenue?: number
          period_start?: string
          period_end?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}