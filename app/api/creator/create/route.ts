import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { createCreatorProfileSchema } from '@/lib/validations'
import { ApiResponse } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createCreatorProfileSchema.parse(body)

    // Verificar que el usuario esté autenticado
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

    // Verificar que el usuario tenga rol de creador
    const { data: userData, error: userError } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userError || !userData || userData.role !== 'creator') {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Solo los usuarios con rol de creador pueden crear perfiles'
      }, { status: 403 })
    }

    // Verificar que el slug sea único
    const { data: existingProfile } = await supabaseAdmin
      .from('creator_profiles')
      .select('id')
      .eq('slug', validatedData.slug)
      .single()

    if (existingProfile) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'El slug ya está en uso'
      }, { status: 400 })
    }

    // Crear el perfil del creador
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('creator_profiles')
      .insert({
        user_id: user.id,
        display_name: validatedData.display_name,
        bio: validatedData.bio,
        slug: validatedData.slug,
        avatar_url: validatedData.avatar_url,
        banner_url: validatedData.banner_url
      })
      .select()
      .single()

    if (profileError) {
      console.error('Error creating creator profile:', profileError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al crear el perfil del creador'
      }, { status: 500 })
    }

    // Crear entrada inicial en analytics
    await supabaseAdmin
      .from('analytics')
      .insert({
        creator_id: profile.id,
        views: 0,
        subscribers_count: 0,
        revenue: 0
      })

    return NextResponse.json<ApiResponse>({
      success: true,
      data: profile,
      message: 'Perfil de creador creado exitosamente'
    })

  } catch (error) {
    console.error('Error in create creator profile:', error)
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Datos de entrada inválidos',
        data: error
      }, { status: 400 })
    }

    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}