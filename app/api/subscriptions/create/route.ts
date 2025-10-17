import { NextRequest, NextResponse } from 'next/server'
import { createServerClientWithCookies } from '@/lib/supabase/server'
import { createStripeCustomer, createCheckoutSession, SUBSCRIPTION_PLANS } from '@/lib/stripe/config'
import { z } from 'zod'

const createSubscriptionSchema = z.object({
  creatorId: z.string().uuid(),
  planType: z.enum(['basic', 'premium']),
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
    const { creatorId, planType } = createSubscriptionSchema.parse(body)

    // Verificar que el creador existe
    const { data: creator } = await supabase
      .from('creator_profiles')
      .select('id, display_name, stripe_account_id')
      .eq('id', creatorId)
      .single()

    if (!creator) {
      return NextResponse.json(
        { error: 'Creador no encontrado' },
        { status: 404 }
      )
    }

    // Verificar que no existe una suscripción activa
    const { data: existingSubscription } = await supabase
      .from('subscriptions')
      .select('id')
      .eq('subscriber_id', user.id)
      .eq('creator_id', creatorId)
      .eq('status', 'active')
      .single()

    if (existingSubscription) {
      return NextResponse.json(
        { error: 'Ya tienes una suscripción activa con este creador' },
        { status: 400 }
      )
    }

    // Obtener o crear cliente de Stripe
    let stripeCustomerId: string

    const { data: userData } = await supabase
      .from('users')
      .select('email')
      .eq('id', user.id)
      .single()

    if (!userData) {
      throw new Error('Usuario no encontrado')
    }

    // Buscar si ya existe un cliente de Stripe para este usuario
    const { data: existingCustomer } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('subscriber_id', user.id)
      .not('stripe_customer_id', 'is', null)
      .limit(1)
      .single()

    if (existingCustomer?.stripe_customer_id) {
      stripeCustomerId = existingCustomer.stripe_customer_id
    } else {
      // Crear nuevo cliente en Stripe
      const customer = await createStripeCustomer(userData.email, user.id)
      stripeCustomerId = customer.id
    }

    // Obtener el precio de Stripe según el plan
    const plan = SUBSCRIPTION_PLANS[planType]
    const priceId = plan.stripePriceId

    if (!priceId) {
      throw new Error('Price ID de Stripe no configurado')
    }

    // Crear sesión de checkout
    const successUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/subscriptions?success=true&creator=${creator.display_name}`
    const cancelUrl = `${process.env.NEXT_PUBLIC_APP_URL}/${creator.display_name}?canceled=true`

    const session = await createCheckoutSession(
      stripeCustomerId,
      priceId,
      creatorId,
      user.id,
      successUrl,
      cancelUrl
    )

    return NextResponse.json({
      success: true,
      data: {
        checkoutUrl: session.url,
        sessionId: session.id,
      },
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error al crear suscripción:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}