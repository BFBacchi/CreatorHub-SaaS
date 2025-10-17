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
          created_at?: string
          updated_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          creator_id: string
          title: string
          description: string | null
          content_url: string | null
          content_type: 'text' | 'video' | 'image' | 'pdf'
          is_public: boolean
          min_tier_required: 'free' | 'basic' | 'premium'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          creator_id: string
          title: string
          description?: string | null
          content_url?: string | null
          content_type: 'text' | 'video' | 'image' | 'pdf'
          is_public?: boolean
          min_tier_required?: 'free' | 'basic' | 'premium'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          creator_id?: string
          title?: string
          description?: string | null
          content_url?: string | null
          content_type?: 'text' | 'video' | 'image' | 'pdf'
          is_public?: boolean
          min_tier_required?: 'free' | 'basic' | 'premium'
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
          plan_type: 'basic' | 'premium'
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
          plan_type: 'basic' | 'premium'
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
          plan_type?: 'basic' | 'premium'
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
          date: string
          views: number
          unique_visitors: number
          new_subscribers: number
          canceled_subscriptions: number
          revenue: number
          created_at: string
        }
        Insert: {
          id?: string
          creator_id: string
          date: string
          views?: number
          unique_visitors?: number
          new_subscribers?: number
          canceled_subscriptions?: number
          revenue?: number
          created_at?: string
        }
        Update: {
          id?: string
          creator_id?: string
          date?: string
          views?: number
          unique_visitors?: number
          new_subscribers?: number
          canceled_subscriptions?: number
          revenue?: number
          created_at?: string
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