import { createServerClientWithCookies } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function requireAuth() {
  const supabase = await createServerClientWithCookies()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/auth')
  }

  return user
}

export async function requireCreator() {
  const user = await requireAuth()
  const supabase = await createServerClientWithCookies()

  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (userData?.role !== 'creator') {
    redirect('/dashboard')
  }

  const { data: creatorProfile } = await supabase
    .from('creator_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!creatorProfile) {
    redirect('/dashboard/become-creator')
  }

  return { user, creatorProfile }
}

export async function getUser() {
  const supabase = await createServerClientWithCookies()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function getUserRole(userId: string) {
  const supabase = await createServerClientWithCookies()
  
  const { data } = await supabase
    .from('users')
    .select('role')
    .eq('id', userId)
    .single()

  return data?.role || 'subscriber'
}

export async function hasActiveSubscription(userId: string, creatorId: string) {
  const supabase = await createServerClientWithCookies()
  
  const { data } = await supabase
    .from('subscriptions')
    .select('id, status, plan_type')
    .eq('subscriber_id', userId)
    .eq('creator_id', creatorId)
    .eq('status', 'active')
    .single()

  return data
}

export async function canAccessContent(
  userId: string | null,
  creatorId: string,
  contentTier: 'free' | 'basic' | 'premium'
): Promise<boolean> {
  // Contenido gratuito es accesible para todos
  if (contentTier === 'free') {
    return true
  }

  // Si no hay usuario, no puede acceder a contenido de pago
  if (!userId) {
    return false
  }

  const supabase = await createServerClientWithCookies()

  // Verificar si el usuario es el creador
  const { data: creatorProfile } = await supabase
    .from('creator_profiles')
    .select('user_id')
    .eq('id', creatorId)
    .single()

  if (creatorProfile?.user_id === userId) {
    return true
  }

  // Verificar suscripción activa
  const subscription = await hasActiveSubscription(userId, creatorId)

  if (!subscription) {
    return false
  }

  // Verificar nivel de acceso
  if (contentTier === 'basic') {
    return true // Tanto basic como premium pueden acceder
  }

  if (contentTier === 'premium') {
    return subscription.plan_type === 'premium'
  }

  return false
}