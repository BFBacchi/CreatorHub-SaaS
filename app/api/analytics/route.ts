import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { ApiResponse } from '@/types'

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url)
    const creatorId = searchParams.get('creator_id')

    if (!creatorId) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'ID de creador requerido'
      }, { status: 400 })
    }

    // Verificar que el usuario sea el propietario del perfil de creador
    const { data: creatorProfile, error: profileError } = await supabaseAdmin
      .from('creator_profiles')
      .select('user_id')
      .eq('id', creatorId)
      .single()

    if (profileError || !creatorProfile || creatorProfile.user_id !== user.id) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'No tienes permisos para ver estas métricas'
      }, { status: 403 })
    }

    // Obtener analytics
    const { data: analytics, error: analyticsError } = await supabaseAdmin
      .from('analytics')
      .select('*')
      .eq('creator_id', creatorId)
      .single()

    if (analyticsError) {
      console.error('Error fetching analytics:', analyticsError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al obtener las métricas'
      }, { status: 500 })
    }

    // Obtener datos adicionales para el dashboard
    const { data: posts } = await supabaseAdmin
      .from('posts')
      .select('id, title, created_at, is_premium')
      .eq('creator_id', creatorId)
      .order('created_at', { ascending: false })
      .limit(10)

    const { data: recentSubscriptions } = await supabaseAdmin
      .from('subscriptions')
      .select(`
        id,
        created_at,
        plan_type,
        status,
        users!subscriptions_subscriber_id_fkey (
          email
        )
      `)
      .eq('creator_id', creatorId)
      .order('created_at', { ascending: false })
      .limit(10)

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        analytics: analytics || {
          views: 0,
          subscribers_count: 0,
          revenue: 0
        },
        recent_posts: posts || [],
        recent_subscriptions: recentSubscriptions || []
      }
    })

  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { creator_id, views, subscribers_count, revenue } = body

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

    if (!creator_id) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'ID de creador requerido'
      }, { status: 400 })
    }

    // Verificar que el usuario sea el propietario del perfil de creador
    const { data: creatorProfile, error: profileError } = await supabaseAdmin
      .from('creator_profiles')
      .select('user_id')
      .eq('id', creator_id)
      .single()

    if (profileError || !creatorProfile || creatorProfile.user_id !== user.id) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'No tienes permisos para actualizar estas métricas'
      }, { status: 403 })
    }

    // Actualizar analytics
    const updateData: any = {
      updated_at: new Date().toISOString()
    }

    if (views !== undefined) updateData.views = views
    if (subscribers_count !== undefined) updateData.subscribers_count = subscribers_count
    if (revenue !== undefined) updateData.revenue = revenue

    const { data: updatedAnalytics, error: updateError } = await supabaseAdmin
      .from('analytics')
      .update(updateData)
      .eq('creator_id', creator_id)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating analytics:', updateError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al actualizar las métricas'
      }, { status: 500 })
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: updatedAnalytics,
      message: 'Métricas actualizadas exitosamente'
    })

  } catch (error) {
    console.error('Error updating analytics:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}