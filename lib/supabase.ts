/**
 * Utilidades de Supabase para CreatorHub
 * Cliente para server-side y client-side
 */

import { createClient } from '@supabase/supabase-js';
import { createClientComponentClient, createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

// Types
export interface User {
  id: string;
  email: string;
  role: 'creator' | 'subscriber' | 'admin';
  created_at: string;
  updated_at: string;
}

export interface CreatorProfile {
  id: string;
  user_id: string;
  display_name: string;
  bio: string | null;
  slug: string;
  avatar_url: string | null;
  banner_url: string | null;
  stripe_account_id: string | null;
  subscription_price: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  creator_id: string;
  title: string;
  description: string | null;
  content_url: string | null;
  type: 'video' | 'pdf' | 'image' | 'audio' | 'text';
  is_premium: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  subscriber_id: string;
  creator_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status: 'active' | 'canceled' | 'past_due' | 'incomplete';
  plan_type: 'monthly' | 'yearly';
  current_period_start: string | null;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}

export interface Analytics {
  id: string;
  creator_id: string;
  views: number;
  subscribers_count: number;
  revenue: number;
  posts_count: number;
  updated_at: string;
}

/**
 * Cliente de Supabase para Server Components
 */
export function createServerSupabaseClient() {
  const cookieStore = cookies();
  return createServerComponentClient({ cookies: () => cookieStore });
}

/**
 * Cliente de Supabase para Client Components
 */
export function createClientSupabaseClient() {
  return createClientComponentClient();
}

/**
 * Cliente de Supabase con Service Role (para operaciones admin)
 * ⚠️ Solo usar en API routes del servidor
 */
export function createAdminSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Faltan variables de entorno de Supabase');
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Obtiene el usuario autenticado actual
 */
export async function getCurrentUser() {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

/**
 * Verifica si un usuario es creador
 */
export async function isUserCreator(userId: string): Promise<boolean> {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from('users')
    .select('role')
    .eq('id', userId)
    .single();

  if (error) return false;
  return data?.role === 'creator';
}

/**
 * Obtiene el perfil de creador por slug
 */
export async function getCreatorBySlug(slug: string): Promise<CreatorProfile | null> {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from('creator_profiles')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error) return null;
  return data;
}

/**
 * Verifica si un usuario está suscrito a un creador
 */
export async function isSubscribedToCreator(
  subscriberId: string,
  creatorId: string
): Promise<boolean> {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from('subscriptions')
    .select('status')
    .eq('subscriber_id', subscriberId)
    .eq('creator_id', creatorId)
    .single();

  if (error) return false;
  return data?.status === 'active';
}
