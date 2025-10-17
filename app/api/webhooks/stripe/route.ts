import { NextRequest, NextResponse } from 'next/server'
import { stripe, STRIPE_WEBHOOK_SECRET } from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase'
import { StripeWebhookEvent } from '@/types'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')

    if (!signature) {
      console.error('No Stripe signature found')
      return NextResponse.json({ error: 'No signature' }, { status: 400 })
    }

    let event: StripeWebhookEvent

    try {
      event = stripe.webhooks.constructEvent(body, signature, STRIPE_WEBHOOK_SECRET)
    } catch (err) {
      console.error('Webhook signature verification failed:', err)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    console.log('Processing webhook event:', event.type)

    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event)
        break

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event)
        break

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event)
        break

      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event)
        break

      case 'invoice.payment_failed':
        await handlePaymentFailed(event)
        break

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })

  } catch (error) {
    console.error('Error processing webhook:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}

async function handleCheckoutSessionCompleted(event: StripeWebhookEvent) {
  const session = event.data.object as any
  const { creator_id, subscriber_id, plan_type } = session.metadata

  try {
    // Obtener la suscripción de Stripe
    const subscription = await stripe.subscriptions.retrieve(session.subscription)

    // Crear registro de suscripción en Supabase
    const { error: subscriptionError } = await supabaseAdmin
      .from('subscriptions')
      .insert({
        subscriber_id,
        creator_id,
        stripe_customer_id: session.customer,
        stripe_subscription_id: subscription.id,
        status: subscription.status,
        plan_type
      })

    if (subscriptionError) {
      console.error('Error creating subscription:', subscriptionError)
      return
    }

    // Actualizar analytics del creador
    await supabaseAdmin
      .from('analytics')
      .update({
        subscribers_count: supabaseAdmin.raw('subscribers_count + 1'),
        updated_at: new Date().toISOString()
      })
      .eq('creator_id', creator_id)

    // Obtener datos del creador para el email
    const { data: creatorProfile } = await supabaseAdmin
      .from('creator_profiles')
      .select('display_name, slug')
      .eq('id', creator_id)
      .single()

    const { data: subscriber } = await supabaseAdmin
      .from('users')
      .select('email')
      .eq('id', subscriber_id)
      .single()

    // Enviar email de bienvenida al suscriptor
    if (subscriber?.email && creatorProfile) {
      await resend.emails.send({
        from: 'CreatorHub <noreply@creatorhub.com>',
        to: subscriber.email,
        subject: `¡Bienvenido a ${creatorProfile.display_name}!`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1>¡Bienvenido a ${creatorProfile.display_name}!</h1>
            <p>Gracias por suscribirte. Ahora tienes acceso a contenido exclusivo.</p>
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/${creatorProfile.slug}" 
               style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
              Ver Contenido
            </a>
          </div>
        `
      })
    }

    console.log('Subscription created successfully')

  } catch (error) {
    console.error('Error handling checkout session completed:', error)
  }
}

async function handleSubscriptionUpdated(event: StripeWebhookEvent) {
  const subscription = event.data.object as any

  try {
    const { error } = await supabaseAdmin
      .from('subscriptions')
      .update({
        status: subscription.status,
        updated_at: new Date().toISOString()
      })
      .eq('stripe_subscription_id', subscription.id)

    if (error) {
      console.error('Error updating subscription:', error)
    }

    console.log('Subscription updated successfully')

  } catch (error) {
    console.error('Error handling subscription updated:', error)
  }
}

async function handleSubscriptionDeleted(event: StripeWebhookEvent) {
  const subscription = event.data.object as any

  try {
    const { error } = await supabaseAdmin
      .from('subscriptions')
      .update({
        status: 'canceled',
        updated_at: new Date().toISOString()
      })
      .eq('stripe_subscription_id', subscription.id)

    if (error) {
      console.error('Error canceling subscription:', error)
      return
    }

    // Obtener datos para actualizar analytics
    const { data: subscriptionData } = await supabaseAdmin
      .from('subscriptions')
      .select('creator_id')
      .eq('stripe_subscription_id', subscription.id)
      .single()

    if (subscriptionData) {
      // Actualizar analytics del creador
      await supabaseAdmin
        .from('analytics')
        .update({
          subscribers_count: supabaseAdmin.raw('subscribers_count - 1'),
          updated_at: new Date().toISOString()
        })
        .eq('creator_id', subscriptionData.creator_id)
    }

    console.log('Subscription canceled successfully')

  } catch (error) {
    console.error('Error handling subscription deleted:', error)
  }
}

async function handlePaymentSucceeded(event: StripeWebhookEvent) {
  const invoice = event.data.object as any

  try {
    // Obtener datos de la suscripción
    const { data: subscriptionData } = await supabaseAdmin
      .from('subscriptions')
      .select('creator_id, plan_type')
      .eq('stripe_subscription_id', invoice.subscription)
      .single()

    if (subscriptionData) {
      // Actualizar revenue en analytics
      const amount = invoice.amount_paid / 100 // Convertir de centavos a dólares
      
      await supabaseAdmin
        .from('analytics')
        .update({
          revenue: supabaseAdmin.raw(`revenue + ${amount}`),
          updated_at: new Date().toISOString()
        })
        .eq('creator_id', subscriptionData.creator_id)
    }

    console.log('Payment succeeded, analytics updated')

  } catch (error) {
    console.error('Error handling payment succeeded:', error)
  }
}

async function handlePaymentFailed(event: StripeWebhookEvent) {
  const invoice = event.data.object as any

  try {
    // Actualizar estado de la suscripción
    await supabaseAdmin
      .from('subscriptions')
      .update({
        status: 'past_due',
        updated_at: new Date().toISOString()
      })
      .eq('stripe_subscription_id', invoice.subscription)

    console.log('Payment failed, subscription status updated')

  } catch (error) {
    console.error('Error handling payment failed:', error)
  }
}