import { NextRequest, NextResponse } from 'next/server'
import { createServerClientWithCookies } from '@/lib/supabase/server'
import { z } from 'zod'

const MAX_FILE_SIZE = 100 * 1024 * 1024 // 100MB

const createPostSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  content_type: z.enum(['text', 'video', 'image', 'pdf']),
  is_public: z.boolean().default(false),
  min_tier_required: z.enum(['free', 'basic', 'premium']).default('basic'),
})

export async function POST(request: NextRequest) {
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

    // Obtener perfil del creador
    const { data: creatorProfile } = await supabase
      .from('creator_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!creatorProfile) {
      return NextResponse.json(
        { error: 'Debes ser un creador para publicar contenido' },
        { status: 403 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const metadata = formData.get('metadata') as string

    // Validar metadata
    const validatedData = createPostSchema.parse(JSON.parse(metadata))

    let contentUrl = null

    // Si hay un archivo, subirlo a Supabase Storage
    if (file) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: 'El archivo excede el tamaño máximo permitido (100MB)' },
          { status: 400 }
        )
      }

      const fileExt = file.name.split('.').pop()
      const fileName = `${creatorProfile.id}/${Date.now()}.${fileExt}`
      const bucket = validatedData.content_type === 'image' ? 'images' : 'content'

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(fileName, file, {
          contentType: file.type,
          upsert: false,
        })

      if (uploadError) {
        throw uploadError
      }

      // Obtener URL pública
      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(fileName)

      contentUrl = publicUrl
    }

    // Crear el post
    const { data: post, error: createError } = await supabase
      .from('posts')
      .insert({
        creator_id: creatorProfile.id,
        title: validatedData.title,
        description: validatedData.description,
        content_url: contentUrl,
        content_type: validatedData.content_type,
        is_public: validatedData.is_public,
        min_tier_required: validatedData.min_tier_required,
      })
      .select()
      .single()

    if (createError) {
      // Si falla la creación del post, eliminar el archivo subido
      if (contentUrl && file) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${creatorProfile.id}/${Date.now()}.${fileExt}`
        const bucket = validatedData.content_type === 'image' ? 'images' : 'content'
        
        await supabase.storage
          .from(bucket)
          .remove([fileName])
      }
      throw createError
    }

    return NextResponse.json({
      success: true,
      data: post,
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error al crear post:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}