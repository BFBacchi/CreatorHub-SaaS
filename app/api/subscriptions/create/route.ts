import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { createSubscriptionSchema } from '@/utils/validations'
import { stripe, STRIPE_CONFIG } from '@/lib/stripe/config'

export async function POST(request: NextRequest) {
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

    // Parse and validate request body
    const body = await request.json()
    const validatedData = createSubscriptionSchema.parse(body)

    // Get creator profile
    const { data: creatorProfile, error: creatorError } = await supabase
      .from('creator_profiles')
      .select('*')
      .eq('id', validatedData.creator_id)
      .single()

    if (creatorError || !creatorProfile) {
      return NextResponse.json(
        { error: 'Creator not found' },
        { status: 404 }
      )
    }

    // Check if user is already subscribed to this creator
    const { data: existingSubscription } = await supabase
      .from('subscriptions')
      .select('id')
      .eq('subscriber_id', user.id)
      .eq('creator_id', validatedData.creator_id)
      .eq('status', 'active')
      .single()

    if (existingSubscription) {
      return NextResponse.json(
        { error: 'Already subscribed to this creator' },
        { status: 400 }
      )
    }

    // Create or get Stripe customer
    let customerId: string
    
    const existingCustomers = await stripe.customers.list({
      email: user.email!,
      limit: 1,
    })

    if (existingCustomers.data.length > 0) {
      customerId = existingCustomers.data[0].id
    } else {
      const customer = await stripe.customers.create({
        email: user.email!,
        metadata: {
          user_id: user.id,
        },
      })
      customerId = customer.id
    }

    // Create Stripe price if it doesn't exist
    const priceData = {
      unit_amount: creatorProfile.subscription_price,
      currency: STRIPE_CONFIG.currency,
      recurring: STRIPE_CONFIG.plans[validatedData.plan_type],
      product_data: {
        name: `${creatorProfile.display_name} - ${validatedData.plan_type} subscription`,
        metadata: {
          creator_id: creatorProfile.id,
          plan_type: validatedData.plan_type,
        },
      },
    }

    const price = await stripe.prices.create(priceData)

    // Create Stripe subscription
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: price.id }],
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
      application_fee_percent: 5, // 5% platform fee
      transfer_data: {
        destination: creatorProfile.stripe_account_id!,
      },
      metadata: {
        creator_id: creatorProfile.id,
        subscriber_id: user.id,
        plan_type: validatedData.plan_type,
      },
    })

    // Save subscription to database
    const { data: dbSubscription, error: dbError } = await supabase
      .from('subscriptions')
      .insert({
        subscriber_id: user.id,
        creator_id: validatedData.creator_id,
        stripe_customer_id: customerId,
        stripe_subscription_id: subscription.id,
        status: subscription.status === 'active' ? 'active' : 'unpaid',
        plan_type: validatedData.plan_type,
        current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      })
      .select()
      .single()

    if (dbError) {
      // If database creation fails, cancel the Stripe subscription
      await stripe.subscriptions.cancel(subscription.id)
      throw dbError
    }

    const latestInvoice = subscription.latest_invoice as any
    const paymentIntent = latestInvoice?.payment_intent

    return NextResponse.json({
      subscription: dbSubscription,
      client_secret: paymentIntent?.client_secret,
      subscription_id: subscription.id,
    })

  } catch (error) {
    console.error('Error creating subscription:', error)
    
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

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') // 'subscriber' or 'creator'

    let query = supabase
      .from('subscriptions')
      .select(`
        *,
        creator:creator_profiles(display_name, slug, avatar_url),
        subscriber:users(email)
      `)

    if (type === 'subscriber') {
      query = query.eq('subscriber_id', user.id)
    } else if (type === 'creator') {
      // Get subscriptions for user's creator profile
      const { data: creatorProfile } = await supabase
        .from('creator_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (!creatorProfile) {
        return NextResponse.json({ subscriptions: [] })
      }

      query = query.eq('creator_id', creatorProfile.id)
    } else {
      return NextResponse.json(
        { error: 'Type parameter is required (subscriber or creator)' },
        { status: 400 }
      )
    }

    const { data: subscriptions, error } = await query

    if (error) {
      throw error
    }

    return NextResponse.json({ subscriptions })

  } catch (error) {
    console.error('Error fetching subscriptions:', error)
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}