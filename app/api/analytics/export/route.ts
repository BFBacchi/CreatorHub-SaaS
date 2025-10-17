import { NextRequest, NextResponse } from 'next/server'
import { createServerClientWithCookies } from '@/lib/supabase/server'
import { requireCreator } from '@/lib/auth/helpers'

export async function GET(request: NextRequest) {
  try {
    const { creatorProfile } = await requireCreator()
    const supabase = await createServerClientWithCookies()
    
    const { searchParams } = new URL(request.url)
    const format = searchParams.get('format') || 'csv' // csv o json
    const startDate = searchParams.get('start_date')
    const endDate = searchParams.get('end_date')

    // Validar fechas
    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'Se requieren fechas de inicio y fin' },
        { status: 400 }
      )
    }

    // Obtener datos de analytics
    const { data: analytics, error } = await supabase
      .from('analytics')
      .select('*')
      .eq('creator_id', creatorProfile.id)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: true })

    if (error) {
      throw error
    }

    // Obtener información de suscriptores
    const { data: subscriptions } = await supabase
      .from('subscriptions')
      .select(`
        *,
        subscriber:users!subscriber_id(email)
      `)
      .eq('creator_id', creatorProfile.id)
      .gte('created_at', startDate)
      .lte('created_at', endDate)

    if (format === 'csv') {
      // Generar CSV
      const csvHeaders = [
        'Fecha',
        'Vistas',
        'Visitantes Únicos',
        'Nuevos Suscriptores',
        'Cancelaciones',
        'Ingresos ($)',
      ]

      const csvRows = analytics.map(row => [
        row.date,
        row.views,
        row.unique_visitors,
        row.new_subscribers,
        row.canceled_subscriptions,
        row.revenue,
      ])

      const csvContent = [
        csvHeaders.join(','),
        ...csvRows.map(row => row.join(',')),
      ].join('\n')

      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="analytics_${startDate}_${endDate}.csv"`,
        },
      })
    } else {
      // Devolver JSON
      return NextResponse.json({
        success: true,
        data: {
          analytics,
          subscriptions: subscriptions?.map(sub => ({
            id: sub.id,
            subscriber_email: sub.subscriber.email,
            plan_type: sub.plan_type,
            status: sub.status,
            created_at: sub.created_at,
          })),
          summary: {
            totalViews: analytics.reduce((sum, day) => sum + day.views, 0),
            totalUniqueVisitors: analytics.reduce((sum, day) => sum + day.unique_visitors, 0),
            totalNewSubscribers: analytics.reduce((sum, day) => sum + day.new_subscribers, 0),
            totalCancellations: analytics.reduce((sum, day) => sum + day.canceled_subscriptions, 0),
            totalRevenue: analytics.reduce((sum, day) => sum + Number(day.revenue), 0),
          },
        },
      })
    }

  } catch (error) {
    console.error('Error al exportar analytics:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}