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
          created_at?: string
          updated_at?: string
        }
      }
      posts: {
        Row: {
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
        Insert: {
          id?: string
          creator_id: string
          title: string
          content_url: string
          type: 'video' | 'pdf' | 'image' | 'text'
          description?: string | null
          is_premium?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          creator_id?: string
          title?: string
          content_url?: string
          type?: 'video' | 'pdf' | 'image' | 'text'
          description?: string | null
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
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          subscriber_id: string
          creator_id: string
          stripe_customer_id: string
          stripe_subscription_id: string
          status: 'active' | 'canceled' | 'past_due' | 'unpaid'
          plan_type: 'monthly' | 'yearly'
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
          updated_at: string
        }
        Insert: {
          id?: string
          creator_id: string
          views?: number
          subscribers_count?: number
          revenue?: number
          updated_at?: string
        }
        Update: {
          id?: string
          creator_id?: string
          views?: number
          subscribers_count?: number
          revenue?: number
          updated_at?: string
        }
      }
    }
  }
}