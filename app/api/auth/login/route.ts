import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { ApiResponse } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Email y contraseña son requeridos'
      }, { status: 400 })
    }

    // Autenticar usuario
    const { data: authData, error: authError } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password
    })

    if (authError) {
      console.error('Error authenticating user:', authError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Credenciales inválidas'
      }, { status: 401 })
    }

    if (!authData.user || !authData.session) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error en la autenticación'
      }, { status: 401 })
    }

    // Obtener datos del usuario
    const { data: userData, error: userError } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('id', authData.user.id)
      .single()

    if (userError) {
      console.error('Error fetching user data:', userError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al obtener datos del usuario'
      }, { status: 500 })
    }

    // Obtener perfil de creador si existe
    let creatorProfile = null
    if (userData.role === 'creator') {
      const { data: profileData } = await supabaseAdmin
        .from('creator_profiles')
        .select('*')
        .eq('user_id', authData.user.id)
        .single()

      creatorProfile = profileData
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        user: {
          id: authData.user.id,
          email: authData.user.email,
          role: userData.role
        },
        session: {
          access_token: authData.session.access_token,
          refresh_token: authData.session.refresh_token,
          expires_at: authData.session.expires_at
        },
        creator_profile: creatorProfile
      },
      message: 'Inicio de sesión exitoso'
    })

  } catch (error) {
    console.error('Error in login:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}