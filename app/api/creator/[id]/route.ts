import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { ApiResponse } from '@/types'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    // Obtener perfil del creador
    const { data: profile, error: profileError } = await supabase
      .from('creator_profiles')
      .select(`
        *,
        posts (
          id,
          title,
          content_url,
          type,
          description,
          is_premium,
          created_at
        )
      `)
      .eq('id', id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Perfil de creador no encontrado'
      }, { status: 404 })
    }

    // Obtener analytics del creador
    const { data: analytics } = await supabase
      .from('analytics')
      .select('*')
      .eq('creator_id', id)
      .single()

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        profile,
        analytics: analytics || {
          views: 0,
          subscribers_count: 0,
          revenue: 0
        }
      }
    })

  } catch (error) {
    console.error('Error fetching creator profile:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const body = await request.json()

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
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Token inválido'
      }, { status: 401 })
    }

    // Verificar que el usuario sea el propietario del perfil
    const { data: profile, error: profileError } = await supabase
      .from('creator_profiles')
      .select('user_id')
      .eq('id', id)
      .single()

    if (profileError || !profile || profile.user_id !== user.id) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'No tienes permisos para editar este perfil'
      }, { status: 403 })
    }

    // Actualizar el perfil
    const { data: updatedProfile, error: updateError } = await supabase
      .from('creator_profiles')
      .update({
        display_name: body.display_name,
        bio: body.bio,
        avatar_url: body.avatar_url,
        banner_url: body.banner_url,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating creator profile:', updateError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al actualizar el perfil'
      }, { status: 500 })
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: updatedProfile,
      message: 'Perfil actualizado exitosamente'
    })

  } catch (error) {
    console.error('Error updating creator profile:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}