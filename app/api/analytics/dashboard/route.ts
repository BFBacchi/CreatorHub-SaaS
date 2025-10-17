import { NextRequest, NextResponse } from 'next/server'
import { createServerClientWithCookies } from '@/lib/supabase/server'
import { requireCreator } from '@/lib/auth/helpers'

export async function GET(request: NextRequest) {
  try {
    const { creatorProfile } = await requireCreator()
    const supabase = await createServerClientWithCookies()
    
    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || '7d' // 7d, 30d, 90d
    
    // Calcular fecha de inicio según el período
    const endDate = new Date()
    const startDate = new Date()
    
    switch (period) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7)
        break
      case '30d':
        startDate.setDate(endDate.getDate() - 30)
        break
      case '90d':
        startDate.setDate(endDate.getDate() - 90)
        break
    }

    // Obtener analytics del período
    const { data: analytics, error } = await supabase
      .from('analytics')
      .select('*')
      .eq('creator_id', creatorProfile.id)
      .gte('date', startDate.toISOString().split('T')[0])
      .lte('date', endDate.toISOString().split('T')[0])
      .order('date', { ascending: true })

    if (error) {
      throw error
    }

    // Calcular totales
    const totals = analytics.reduce(
      (acc, day) => ({
        views: acc.views + day.views,
        uniqueVisitors: acc.uniqueVisitors + day.unique_visitors,
        newSubscribers: acc.newSubscribers + day.new_subscribers,
        canceledSubscriptions: acc.canceledSubscriptions + day.canceled_subscriptions,
        revenue: acc.revenue + Number(day.revenue),
      }),
      {
        views: 0,
        uniqueVisitors: 0,
        newSubscribers: 0,
        canceledSubscriptions: 0,
        revenue: 0,
      }
    )

    // Obtener total de suscriptores activos
    const { count: activeSubscribers } = await supabase
      .from('subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('creator_id', creatorProfile.id)
      .eq('status', 'active')

    // Obtener distribución de planes
    const { data: planDistribution } = await supabase
      .from('subscriptions')
      .select('plan_type')
      .eq('creator_id', creatorProfile.id)
      .eq('status', 'active')

    const planCounts = planDistribution?.reduce(
      (acc, sub) => {
        acc[sub.plan_type] = (acc[sub.plan_type] || 0) + 1
        return acc
      },
      { basic: 0, premium: 0 } as Record<string, number>
    ) || { basic: 0, premium: 0 }

    // Obtener posts más vistos (simulado por ahora)
    const { data: topPosts } = await supabase
      .from('posts')
      .select('id, title, created_at')
      .eq('creator_id', creatorProfile.id)
      .order('created_at', { ascending: false })
      .limit(5)

    // Calcular métricas de crecimiento
    const growth = calculateGrowthMetrics(analytics)

    return NextResponse.json({
      success: true,
      data: {
        period,
        totals: {
          ...totals,
          activeSubscribers: activeSubscribers || 0,
        },
        planDistribution: planCounts,
        dailyStats: analytics,
        topPosts: topPosts || [],
        growth,
      },
    })

  } catch (error) {
    console.error('Error al obtener analytics:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

function calculateGrowthMetrics(analytics: any[]) {
  if (!analytics || analytics.length < 2) {
    return {
      views: 0,
      subscribers: 0,
      revenue: 0,
    }
  }

  // Comparar primera mitad vs segunda mitad del período
  const midPoint = Math.floor(analytics.length / 2)
  const firstHalf = analytics.slice(0, midPoint)
  const secondHalf = analytics.slice(midPoint)

  const firstHalfTotals = firstHalf.reduce(
    (acc, day) => ({
      views: acc.views + day.views,
      subscribers: acc.subscribers + day.new_subscribers - day.canceled_subscriptions,
      revenue: acc.revenue + Number(day.revenue),
    }),
    { views: 0, subscribers: 0, revenue: 0 }
  )

  const secondHalfTotals = secondHalf.reduce(
    (acc, day) => ({
      views: acc.views + day.views,
      subscribers: acc.subscribers + day.new_subscribers - day.canceled_subscriptions,
      revenue: acc.revenue + Number(day.revenue),
    }),
    { views: 0, subscribers: 0, revenue: 0 }
  )

  return {
    views: calculateGrowthPercentage(firstHalfTotals.views, secondHalfTotals.views),
    subscribers: calculateGrowthPercentage(firstHalfTotals.subscribers, secondHalfTotals.subscribers),
    revenue: calculateGrowthPercentage(firstHalfTotals.revenue, secondHalfTotals.revenue),
  }
}

function calculateGrowthPercentage(oldValue: number, newValue: number): number {
  if (oldValue === 0) return newValue > 0 ? 100 : 0
  return Math.round(((newValue - oldValue) / oldValue) * 100)
}