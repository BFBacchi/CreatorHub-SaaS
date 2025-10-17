import { NextRequest, NextResponse } from 'next/server'
import { createServerClientWithCookies } from '@/lib/supabase/server'
import { z } from 'zod'

const updateCreatorSchema = z.object({
  display_name: z.string().min(2).max(50).optional(),
  bio: z.string().max(500).optional(),
  avatar_url: z.string().url().optional().nullable(),
  banner_url: z.string().url().optional().nullable(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createServerClientWithCookies()
    
    // Obtener perfil del creador con estadísticas
    const { data: profile, error } = await supabase
      .from('creator_profiles')
      .select(`
        *,
        users!inner(email),
        subscriptions(count),
        posts(count)
      `)
      .eq('id', params.id)
      .single()

    if (error || !profile) {
      return NextResponse.json(
        { error: 'Creador no encontrado' },
        { status: 404 }
      )
    }

    // Obtener analytics del mes actual
    const currentDate = new Date()
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
    
    const { data: analytics } = await supabase
      .from('analytics')
      .select('views, revenue, new_subscribers')
      .eq('creator_id', params.id)
      .gte('date', startOfMonth.toISOString())
      .order('date', { ascending: false })

    const monthlyStats = analytics?.reduce(
      (acc, day) => ({
        views: acc.views + day.views,
        revenue: acc.revenue + day.revenue,
        new_subscribers: acc.new_subscribers + day.new_subscribers,
      }),
      { views: 0, revenue: 0, new_subscribers: 0 }
    )

    return NextResponse.json({
      success: true,
      data: {
        ...profile,
        stats: monthlyStats,
      },
    })

  } catch (error) {
    console.error('Error al obtener perfil de creador:', error)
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

    // Verificar que el usuario es el dueño del perfil
    const { data: profile } = await supabase
      .from('creator_profiles')
      .select('user_id')
      .eq('id', params.id)
      .single()

    if (!profile || profile.user_id !== user.id) {
      return NextResponse.json(
        { error: 'No tienes permisos para actualizar este perfil' },
        { status: 403 }
      )
    }

    // Validar datos de entrada
    const body = await request.json()
    const validatedData = updateCreatorSchema.parse(body)

    // Actualizar perfil
    const { data: updatedProfile, error: updateError } = await supabase
      .from('creator_profiles')
      .update(validatedData)
      .eq('id', params.id)
      .select()
      .single()

    if (updateError) {
      throw updateError
    }

    return NextResponse.json({
      success: true,
      data: updatedProfile,
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error al actualizar perfil de creador:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}