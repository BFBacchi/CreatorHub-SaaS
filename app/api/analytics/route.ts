import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerClient()
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get creator profile
    const { data: creatorProfile, error: profileError } = await supabase
      .from('creator_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (profileError || !creatorProfile) {
      return NextResponse.json(
        { error: 'Creator profile not found' },
        { status: 404 }
      )
    }

    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'month' // month, year, all

    let dateFilter = ''
    const now = new Date()

    switch (period) {
      case 'month':
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        dateFilter = `period_start.gte.${startOfMonth.toISOString()}`
        break
      case 'year':
        const startOfYear = new Date(now.getFullYear(), 0, 1)
        dateFilter = `period_start.gte.${startOfYear.toISOString()}`
        break
      default:
        // No filter for 'all'
        break
    }

    // Get analytics data
    let analyticsQuery = supabase
      .from('analytics')
      .select('*')
      .eq('creator_id', creatorProfile.id)
      .order('period_start', { ascending: false })

    if (dateFilter) {
      analyticsQuery = analyticsQuery.filter('period_start', 'gte', 
        period === 'month' 
          ? new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
          : new Date(now.getFullYear(), 0, 1).toISOString()
      )
    }

    const { data: analytics, error: analyticsError } = await analyticsQuery

    if (analyticsError) {
      throw analyticsError
    }

    // Get current stats
    const { count: totalSubscribers } = await supabase
      .from('subscriptions')
      .select('*', { count: 'exact' })
      .eq('creator_id', creatorProfile.id)
      .eq('status', 'active')

    const { count: totalPosts } = await supabase
      .from('posts')
      .select('*', { count: 'exact' })
      .eq('creator_id', creatorProfile.id)

    // Calculate total revenue
    const totalRevenue = analytics?.reduce((sum, record) => sum + (record.revenue || 0), 0) || 0

    // Get monthly revenue trend (last 12 months)
    const last12Months = new Date()
    last12Months.setMonth(last12Months.getMonth() - 12)

    const { data: monthlyTrend } = await supabase
      .from('analytics')
      .select('period_start, revenue, subscribers_count')
      .eq('creator_id', creatorProfile.id)
      .gte('period_start', last12Months.toISOString())
      .order('period_start', { ascending: true })

    return NextResponse.json({
      current_stats: {
        total_subscribers: totalSubscribers || 0,
        total_posts: totalPosts || 0,
        total_revenue: totalRevenue,
      },
      analytics: analytics || [],
      monthly_trend: monthlyTrend || [],
    })

  } catch (error) {
    console.error('Error fetching analytics:', error)
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}