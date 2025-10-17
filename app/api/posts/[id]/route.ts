import { NextRequest, NextResponse } from 'next/server'
import { createServerClientWithCookies } from '@/lib/supabase/server'
import { z } from 'zod'

const updatePostSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  is_public: z.boolean().optional(),
  min_tier_required: z.enum(['free', 'basic', 'premium']).optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createServerClientWithCookies()
    
    // Obtener el post con información del creador
    const { data: post, error } = await supabase
      .from('posts')
      .select(`
        *,
        creator:creator_profiles!inner(
          id,
          display_name,
          slug,
          avatar_url
        )
      `)
      .eq('id', params.id)
      .single()

    if (error || !post) {
      return NextResponse.json(
        { error: 'Post no encontrado' },
        { status: 404 }
      )
    }

    // Verificar permisos de acceso
    const { data: { user } } = await supabase.auth.getUser()

    if (!post.is_public && post.min_tier_required !== 'free') {
      if (!user) {
        return NextResponse.json(
          { error: 'Debes iniciar sesión para ver este contenido' },
          { status: 401 }
        )
      }

      // Verificar si es el creador
      const isCreator = post.creator.id === user.id

      if (!isCreator) {
        // Verificar suscripción
        const { data: subscription } = await supabase
          .from('subscriptions')
          .select('plan_type, status')
          .eq('subscriber_id', user.id)
          .eq('creator_id', post.creator.id)
          .eq('status', 'active')
          .single()

        if (!subscription) {
          return NextResponse.json(
            { error: 'Necesitas una suscripción activa para ver este contenido' },
            { status: 403 }
          )
        }

        // Verificar nivel de suscripción
        if (post.min_tier_required === 'premium' && subscription.plan_type !== 'premium') {
          return NextResponse.json(
            { error: 'Necesitas una suscripción premium para ver este contenido' },
            { status: 403 }
          )
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: post,
    })

  } catch (error) {
    console.error('Error al obtener post:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createServerClientWithCookies()
    
    // Verificar autenticación
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    // Verificar que el usuario es el creador del post
    const { data: post } = await supabase
      .from('posts')
      .select(`
        id,
        creator:creator_profiles!inner(user_id)
      `)
      .eq('id', params.id)
      .single()

    if (!post || post.creator.user_id !== user.id) {
      return NextResponse.json(
        { error: 'No tienes permisos para actualizar este post' },
        { status: 403 }
      )
    }

    // Validar datos de entrada
    const body = await request.json()
    const validatedData = updatePostSchema.parse(body)

    // Actualizar post
    const { data: updatedPost, error: updateError } = await supabase
      .from('posts')
      .update(validatedData)
      .eq('id', params.id)
      .select()
      .single()

    if (updateError) {
      throw updateError
    }

    return NextResponse.json({
      success: true,
      data: updatedPost,
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error al actualizar post:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createServerClientWithCookies()
    
    // Verificar autenticación
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    // Verificar que el usuario es el creador del post
    const { data: post } = await supabase
      .from('posts')
      .select(`
        id,
        content_url,
        content_type,
        creator:creator_profiles!inner(id, user_id)
      `)
      .eq('id', params.id)
      .single()

    if (!post || post.creator.user_id !== user.id) {
      return NextResponse.json(
        { error: 'No tienes permisos para eliminar este post' },
        { status: 403 }
      )
    }

    // Si hay contenido almacenado, eliminarlo
    if (post.content_url) {
      const bucket = post.content_type === 'image' ? 'images' : 'content'
      const filePath = post.content_url.split('/').slice(-2).join('/')
      
      await supabase.storage
        .from(bucket)
        .remove([filePath])
    }

    // Eliminar el post
    const { error: deleteError } = await supabase
      .from('posts')
      .delete()
      .eq('id', params.id)

    if (deleteError) {
      throw deleteError
    }

    return NextResponse.json({
      success: true,
      message: 'Post eliminado exitosamente',
    })

  } catch (error) {
    console.error('Error al eliminar post:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}