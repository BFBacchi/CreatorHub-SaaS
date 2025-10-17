import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { stripe, STRIPE_PRICE_IDS } from '@/lib/stripe'
import { createSubscriptionSchema } from '@/lib/validations'
import { ApiResponse } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createSubscriptionSchema.parse(body)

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

    // Verificar que el creador existe
    const { data: creatorProfile, error: creatorError } = await supabaseAdmin
      .from('creator_profiles')
      .select('id, display_name, slug')
      .eq('id', validatedData.creator_id)
      .single()

    if (creatorError || !creatorProfile) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Creador no encontrado'
      }, { status: 404 })
    }

    // Verificar que el usuario no esté ya suscrito
    const { data: existingSubscription } = await supabaseAdmin
      .from('subscriptions')
      .select('id')
      .eq('subscriber_id', user.id)
      .eq('creator_id', validatedData.creator_id)
      .eq('status', 'active')
      .single()

    if (existingSubscription) {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Ya estás suscrito a este creador'
      }, { status: 400 })
    }

    // Obtener o crear cliente de Stripe
    let stripeCustomerId: string

    // Buscar cliente existente
    const { data: existingCustomer } = await supabaseAdmin
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('subscriber_id', user.id)
      .not('stripe_customer_id', 'is', null)
      .limit(1)
      .single()

    if (existingCustomer) {
      stripeCustomerId = existingCustomer.stripe_customer_id
    } else {
      // Crear nuevo cliente en Stripe
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          user_id: user.id
        }
      })
      stripeCustomerId = customer.id
    }

    // Crear sesión de checkout de Stripe
    const priceId = validatedData.plan_type === 'monthly' 
      ? STRIPE_PRICE_IDS.MONTHLY 
      : STRIPE_PRICE_IDS.YEARLY

    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: validatedData.success_url || `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
      cancel_url: validatedData.cancel_url || `${process.env.NEXT_PUBLIC_APP_URL}/${creatorProfile.slug}?canceled=true`,
      metadata: {
        creator_id: validatedData.creator_id,
        subscriber_id: user.id,
        plan_type: validatedData.plan_type
      }
    })

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        session_id: session.id,
        url: session.url
      },
      message: 'Sesión de checkout creada exitosamente'
    })

  } catch (error) {
    console.error('Error creating subscription:', error)
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Datos de entrada inválidos',
        data: error
      }, { status: 400 })
    }

    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}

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

    let query = supabaseAdmin
      .from('subscriptions')
      .select(`
        *,
        creator_profiles (
          id,
          display_name,
          slug,
          avatar_url
        )
      `)
      .eq('subscriber_id', user.id)

    if (creatorId) {
      query = query.eq('creator_id', creatorId)
    }

    const { data: subscriptions, error: subscriptionsError } = await query

    if (subscriptionsError) {
      console.error('Error fetching subscriptions:', subscriptionsError)
      return NextResponse.json<ApiResponse>({
        success: false,
        error: 'Error al obtener las suscripciones'
      }, { status: 500 })
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: subscriptions
    })

  } catch (error) {
    console.error('Error fetching subscriptions:', error)
    return NextResponse.json<ApiResponse>({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 })
  }
}