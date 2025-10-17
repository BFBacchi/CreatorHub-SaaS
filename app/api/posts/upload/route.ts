import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { createPostSchema } from '@/lib/validations'
import { ApiResponse } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createPostSchema.parse(body)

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

    // Verificar que el usuario tenga un perfil de creador
    const { data: creatorProfile, error: profileError } = await supabaseAdmin
      .from('creator_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (profileError || !creatorProfile) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Debes tener un perfil de creador para subir contenido'
      }, { status: 403 })
    }

    // Crear el post
    const { data: post, error: postError } = await supabaseAdmin
      .from('posts')
      .insert({
        creator_id: creatorProfile.id,
        title: validatedData.title,
        content_url: validatedData.content_url,
        type: validatedData.type,
        description: validatedData.description,
        is_premium: validatedData.is_premium
      })
      .select()
      .single()

    if (postError) {
      console.error('Error creating post:', postError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al crear el post'
      }, { status: 500 })
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: post,
      message: 'Post creado exitosamente'
    })

  } catch (error) {
    console.error('Error in create post:', error)
    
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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const creatorId = searchParams.get('creator_id')
    const isPremium = searchParams.get('is_premium')

    let query = supabaseAdmin
      .from('posts')
      .select(`
        *,
        creator_profiles (
          display_name,
          slug,
          avatar_url
        )
      `)
      .order('created_at', { ascending: false })

    if (creatorId) {
      query = query.eq('creator_id', creatorId)
    }

    if (isPremium !== null) {
      query = query.eq('is_premium', isPremium === 'true')
    }

    const { data: posts, error: postsError } = await query

    if (postsError) {
      console.error('Error fetching posts:', postsError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al obtener los posts'
      }, { status: 500 })
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: posts
    })

  } catch (error) {
    console.error('Error fetching posts:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}