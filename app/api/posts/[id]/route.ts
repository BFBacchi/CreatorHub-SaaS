import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { ApiResponse } from '@/types'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    const { data: post, error: postError } = await supabase
      .from('posts')
      .select(`
        *,
        creator_profiles (
          id,
          display_name,
          slug,
          avatar_url,
          bio
        )
      `)
      .eq('id', id)
      .single()

    if (postError || !post) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Post no encontrado'
      }, { status: 404 })
    }

    // Incrementar contador de vistas
    await supabase
      .from('analytics')
      .update({
        views: supabase.raw('views + 1'),
        updated_at: new Date().toISOString()
      })
      .eq('creator_id', post.creator_id)

    return NextResponse.json<ApiResponse>({
      success: true,
      data: post
    })

  } catch (error) {
    console.error('Error fetching post:', error)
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

    // Verificar que el usuario sea el propietario del post
    const { data: post, error: postError } = await supabase
      .from('posts')
      .select(`
        creator_id,
        creator_profiles!inner(user_id)
      `)
      .eq('id', id)
      .single()

    if (postError || !post || post.creator_profiles.user_id !== user.id) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'No tienes permisos para editar este post'
      }, { status: 403 })
    }

    // Actualizar el post
    const { data: updatedPost, error: updateError } = await supabase
      .from('posts')
      .update({
        title: body.title,
        content_url: body.content_url,
        type: body.type,
        description: body.description,
        is_premium: body.is_premium,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating post:', updateError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al actualizar el post'
      }, { status: 500 })
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: updatedPost,
      message: 'Post actualizado exitosamente'
    })

  } catch (error) {
    console.error('Error updating post:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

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

    // Verificar que el usuario sea el propietario del post
    const { data: post, error: postError } = await supabase
      .from('posts')
      .select(`
        creator_id,
        creator_profiles!inner(user_id)
      `)
      .eq('id', id)
      .single()

    if (postError || !post || post.creator_profiles.user_id !== user.id) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'No tienes permisos para eliminar este post'
      }, { status: 403 })
    }

    // Eliminar el post
    const { error: deleteError } = await supabase
      .from('posts')
      .delete()
      .eq('id', id)

    if (deleteError) {
      console.error('Error deleting post:', deleteError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al eliminar el post'
      }, { status: 500 })
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      message: 'Post eliminado exitosamente'
    })

  } catch (error) {
    console.error('Error deleting post:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}