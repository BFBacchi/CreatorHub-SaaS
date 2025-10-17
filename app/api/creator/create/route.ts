import { NextRequest, NextResponse } from 'next/server'
import { createServerClientWithCookies } from '@/lib/supabase/server'
import { z } from 'zod'

const createCreatorSchema = z.object({
  display_name: z.string().min(2).max(50),
  bio: z.string().max(500).optional(),
  slug: z.string().min(3).max(30).regex(/^[a-z0-9-]+$/),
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

    // Validar datos de entrada
    const body = await request.json()
    const validatedData = createCreatorSchema.parse(body)

    // Verificar si el usuario ya es creador
    const { data: existingProfile } = await supabase
      .from('creator_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (existingProfile) {
      return NextResponse.json(
        { error: 'El usuario ya tiene un perfil de creador' },
        { status: 400 }
      )
    }

    // Verificar si el slug está disponible
    const { data: slugExists } = await supabase
      .from('creator_profiles')
      .select('id')
      .eq('slug', validatedData.slug)
      .single()

    if (slugExists) {
      return NextResponse.json(
        { error: 'Este slug ya está en uso' },
        { status: 400 }
      )
    }

    // Actualizar rol del usuario
    const { error: updateError } = await supabase
      .from('users')
      .update({ role: 'creator' })
      .eq('id', user.id)

    if (updateError) {
      throw updateError
    }

    // Crear perfil de creador
    const { data: creatorProfile, error: createError } = await supabase
      .from('creator_profiles')
      .insert({
        user_id: user.id,
        display_name: validatedData.display_name,
        bio: validatedData.bio,
        slug: validatedData.slug,
      })
      .select()
      .single()

    if (createError) {
      throw createError
    }

    return NextResponse.json({
      success: true,
      data: creatorProfile,
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error al crear perfil de creador:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}