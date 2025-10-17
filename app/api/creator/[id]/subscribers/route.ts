import { NextRequest, NextResponse } from 'next/server'
import { createServerClientWithCookies } from '@/lib/supabase/server'

export async function GET(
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
        { error: 'No tienes permisos para ver estos suscriptores' },
        { status: 403 }
      )
    }

    // Obtener parámetros de paginación
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const status = searchParams.get('status') as 'active' | 'canceled' | null

    let query = supabase
      .from('subscriptions')
      .select(`
        *,
        subscriber:users!subscriber_id(email)
      `, { count: 'exact' })
      .eq('creator_id', params.id)
      .order('created_at', { ascending: false })

    if (status) {
      query = query.eq('status', status)
    }

    const start = (page - 1) * limit
    const end = start + limit - 1

    const { data: subscriptions, error, count } = await query.range(start, end)

    if (error) {
      throw error
    }

    return NextResponse.json({
      success: true,
      data: subscriptions,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    })

  } catch (error) {
    console.error('Error al obtener suscriptores:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}