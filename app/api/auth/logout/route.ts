import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { ApiResponse } from '@/types'

export async function POST(request: NextRequest) {
  try {
    // Verificar autenticación
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Token de autorización requerido'
      }, { status: 401 })
    }

    const token = authHeader.split(' ')[1]
    
    // Verificar el token con Supabase
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token)
    
    if (authError || !user) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Token inválido'
      }, { status: 401 })
    }

    // Cerrar sesión
    const { error: logoutError } = await supabaseAdmin.auth.admin.signOut(user.id)

    if (logoutError) {
      console.error('Error logging out user:', logoutError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al cerrar sesión'
      }, { status: 500 })
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      message: 'Sesión cerrada exitosamente'
    })

  } catch (error) {
    console.error('Error in logout:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}