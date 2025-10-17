import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerClient()
    const { searchParams } = new URL(request.url)
    const slug = searchParams.get('slug')
    
    if (!slug) {
      return NextResponse.json(
        { error: 'Slug is required' },
        { status: 400 }
      )
    }

    // Get creator profile by slug
    const { data: creatorProfile, error } = await supabase
      .from('creator_profiles')
      .select(`
        *,
        user:users(email)
      `)
      .eq('slug', slug)
      .single()

    if (error || !creatorProfile) {
      return NextResponse.json(
        { error: 'Creator not found' },
        { status: 404 }
      )
    }

    // Get recent posts (public ones or all if user is subscribed)
    const { data: { user } } = await supabase.auth.getUser()
    
    let postsQuery = supabase
      .from('posts')
      .select('*')
      .eq('creator_id', creatorProfile.id)
      .order('created_at', { ascending: false })
      .limit(10)

    // If user is not authenticated or not subscribed, only show public posts
    if (!user) {
      postsQuery = postsQuery.eq('is_premium', false)
    } else {
      // Check if user is subscribed
      const { data: subscription } = await supabase
        .from('subscriptions')
        .select('id')
        .eq('subscriber_id', user.id)
        .eq('creator_id', creatorProfile.id)
        .eq('status', 'active')
        .single()

      // If not subscribed, only show public posts
      if (!subscription) {
        postsQuery = postsQuery.eq('is_premium', false)
      }
    }

    const { data: posts } = await postsQuery

    // Get subscriber count
    const { count: subscriberCount } = await supabase
      .from('subscriptions')
      .select('*', { count: 'exact' })
      .eq('creator_id', creatorProfile.id)
      .eq('status', 'active')

    return NextResponse.json({
      creator: creatorProfile,
      posts: posts || [],
      subscriber_count: subscriberCount || 0,
    })

  } catch (error) {
    console.error('Error fetching creator profile:', error)
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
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

    const body = await request.json()
    const { display_name, bio, subscription_price } = body

    // Update creator profile
    const { data: updatedProfile, error: updateError } = await supabase
      .from('creator_profiles')
      .update({
        display_name,
        bio,
        subscription_price,
      })
      .eq('id', creatorProfile.id)
      .select()
      .single()

    if (updateError) {
      throw updateError
    }

    return NextResponse.json({ creator: updatedProfile })

  } catch (error) {
    console.error('Error updating creator profile:', error)
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}