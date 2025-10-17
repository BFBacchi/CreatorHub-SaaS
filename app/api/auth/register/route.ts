import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { ApiResponse } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, role = 'subscriber' } = body

    if (!email || !password) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Email y contraseña son requeridos'
      }, { status: 400 })
    }

    // Validar rol
    if (!['creator', 'subscriber'].includes(role)) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Rol inválido'
      }, { status: 400 })
    }

    // Crear usuario en Supabase Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true // Auto-confirm email for development
    })

    if (authError) {
      console.error('Error creating user:', authError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al crear el usuario'
      }, { status: 500 })
    }

    if (!authData.user) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al crear el usuario'
      }, { status: 500 })
    }

    // Crear registro en la tabla users
    const { error: userError } = await supabaseAdmin
      .from('users')
      .insert({
        id: authData.user.id,
        email: authData.user.email!,
        role
      })

    if (userError) {
      console.error('Error creating user record:', userError)
      // Intentar limpiar el usuario de auth si falla la creación del registro
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al crear el registro del usuario'
      }, { status: 500 })
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        user: {
          id: authData.user.id,
          email: authData.user.email,
          role
        }
      },
      message: 'Usuario creado exitosamente'
    })

  } catch (error) {
    console.error('Error in register:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}