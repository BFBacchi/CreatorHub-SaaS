import { createServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function getAuthenticatedUser() {
  const supabase = createServerClient()
  
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error || !user) {
    redirect('/auth')
  }
  
  return user
}

export async function getUserWithProfile() {
  const user = await getAuthenticatedUser()
  const supabase = createServerClient()
  
  // Get user data with role
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()
  
  if (userError) {
    throw new Error('Failed to fetch user data')
  }
  
  // Get creator profile if user is a creator
  let creatorProfile = null
  if (userData.role === 'creator') {
    const { data: profile } = await supabase
      .from('creator_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single()
    
    creatorProfile = profile
  }
  
  return {
    user: userData,
    creatorProfile,
  }
}

export async function requireCreatorRole() {
  const { user, creatorProfile } = await getUserWithProfile()
  
  if (user.role !== 'creator' || !creatorProfile) {
    redirect('/dashboard')
  }
  
  return { user, creatorProfile }
}