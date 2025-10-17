import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'

export async function createClient() {
  const cookieStore = cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  )
}

export async function createClientFromRequest(request: NextRequest) {
  let supabaseAccessToken = ''

  const cookieStore = request.cookies
  const supabaseAccessTokenCookie = cookieStore.get('supabase-access-token')

  if (supabaseAccessTokenCookie) {
    supabaseAccessToken = supabaseAccessTokenCookie.value
  }

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        },
      },
      global: {
        headers: {
          Authorization: `Bearer ${supabaseAccessToken}`,
        },
      },
    }
  )
}

export async function getUser() {
  const supabase = await createClient()
  
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error) {
      console.error('Error getting user:', error)
      return null
    }
    
    return user
  } catch (error) {
    console.error('Error in getUser:', error)
    return null
  }
}

export async function getUserRole(userId: string) {
  const supabase = await createClient()
  
  try {
    const { data, error } = await supabase
      .from('users')
      .select('role')
      .eq('id', userId)
      .single()
    
    if (error) {
      console.error('Error getting user role:', error)
      return null
    }
    
    return data?.role
  } catch (error) {
    console.error('Error in getUserRole:', error)
    return null
  }
}

export async function requireAuth() {
  const user = await getUser()
  
  if (!user) {
    throw new Error('Usuario no autenticado')
  }
  
  return user
}

export async function requireCreator() {
  const user = await requireAuth()
  const role = await getUserRole(user.id)
  
  if (role !== 'creator') {
    throw new Error('Se requiere rol de creador')
  }
  
  return user
}

export async function getCreatorProfile(userId: string) {
  const supabase = await createClient()
  
  try {
    const { data, error } = await supabase
      .from('creator_profiles')
      .select('*')
      .eq('user_id', userId)
      .single()
    
    if (error) {
      console.error('Error getting creator profile:', error)
      return null
    }
    
    return data
  } catch (error) {
    console.error('Error in getCreatorProfile:', error)
    return null
  }
}