import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import Stripe from 'stripe'
import { stripe } from '@/lib/stripe/config'
import { createServerAdminClient } from '@/lib/supabase/server'
import { EmailService } from '@/lib/email/service'

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = headers().get('stripe-signature') as string

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    console.error('Error al verificar webhook:', err)
    return NextResponse.json(
      { error: 'Webhook signature inválida' },
      { status: 400 }
    )
  }

  const supabase = await createServerAdminClient()

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        
        if (session.mode === 'subscription') {
          const subscriptionId = session.subscription as string
          const customerId = session.customer as string
          const metadata = session.metadata!

          // Obtener detalles de la suscripción
          const subscription = await stripe.subscriptions.retrieve(subscriptionId)

          // Crear registro de suscripción en la base de datos
          const { error } = await supabase
            .from('subscriptions')
            .insert({
              subscriber_id: metadata.subscriberId,
              creator_id: metadata.creatorId,
              stripe_customer_id: customerId,
              stripe_subscription_id: subscriptionId,
              status: 'active',
              plan_type: subscription.items.data[0].price.metadata.tier || 'basic',
              current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
              current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            })

          if (error) {
            console.error('Error al crear suscripción:', error)
            throw error
          }

          // Actualizar analytics
          await updateCreatorAnalytics(metadata.creatorId, 'new_subscriber')

          // Enviar emails de notificación
          try {
            // Obtener información del suscriptor y creador
            const { data: subscriberData } = await supabase
              .from('users')
              .select('email')
              .eq('id', metadata.subscriberId)
              .single()

            const { data: creatorData } = await supabase
              .from('creator_profiles')
              .select(`
                display_name,
                users!inner(email)
              `)
              .eq('id', metadata.creatorId)
              .single()

            if (subscriberData && creatorData) {
              const planName = subscription.items.data[0].price.metadata.tier === 'premium' ? 'Premium' : 'Básico'
              const amount = subscription.items.data[0].price.unit_amount! / 100
              const revenue = amount * 0.8 // 80% para el creador

              // Email de bienvenida al suscriptor
              await EmailService.sendWelcomeEmail(
                subscriberData.email,
                subscriberData.email.split('@')[0],
                creatorData.display_name,
                planName
              )

              // Email de notificación al creador
              await EmailService.sendNewSubscriberNotification(
                creatorData.users.email,
                creatorData.display_name,
                subscriberData.email,
                planName,
                revenue
              )
            }
          } catch (emailError) {
            console.error('Error enviando emails:', emailError)
            // No fallar el webhook por errores de email
          }
        }
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const metadata = subscription.metadata

        // Actualizar información de la suscripción
        const { error } = await supabase
          .from('subscriptions')
          .update({
            status: subscription.status as any,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id)

        if (error) {
          console.error('Error al actualizar suscripción:', error)
          throw error
        }
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const metadata = subscription.metadata

        // Marcar suscripción como cancelada
        const { error } = await supabase
          .from('subscriptions')
          .update({
            status: 'canceled',
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id)

        if (error) {
          console.error('Error al cancelar suscripción:', error)
          throw error
        }

        // Actualizar analytics
        if (metadata.creatorId) {
          await updateCreatorAnalytics(metadata.creatorId, 'canceled_subscription')
        }
        break
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        const subscriptionId = invoice.subscription as string

        // Obtener información de la suscripción
        const { data: subscription } = await supabase
          .from('subscriptions')
          .select('creator_id, plan_type')
          .eq('stripe_subscription_id', subscriptionId)
          .single()

        if (subscription) {
          // Calcular el monto de revenue para el creador (después de comisiones)
          const amount = invoice.amount_paid / 100 // Convertir de centavos a dólares
          const creatorRevenue = amount * 0.8 // 80% para el creador

          // Actualizar analytics con el revenue
          await updateCreatorAnalytics(subscription.creator_id, 'revenue', creatorRevenue)

          // Enviar confirmación de pago
          try {
            const { data: subscriberData } = await supabase
              .from('users')
              .select('email')
              .eq('id', subscription.subscriber_id)
              .single()

            const { data: creatorData } = await supabase
              .from('creator_profiles')
              .select('display_name')
              .eq('id', subscription.creator_id)
              .single()

            if (subscriberData && creatorData && invoice.lines.data[0]) {
              const nextPeriod = new Date(invoice.lines.data[0].period.end * 1000)
              
              await EmailService.sendPaymentConfirmation(
                subscriberData.email,
                subscriberData.email.split('@')[0],
                creatorData.display_name,
                subscription.plan_type === 'premium' ? 'Premium' : 'Básico',
                amount,
                nextPeriod.toLocaleDateString('es-ES')
              )
            }
          } catch (emailError) {
            console.error('Error enviando confirmación de pago:', emailError)
          }
        }
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const subscriptionId = invoice.subscription as string

        // Actualizar estado de la suscripción
        const { error } = await supabase
          .from('subscriptions')
          .update({
            status: 'past_due',
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_subscription_id', subscriptionId)

        if (error) {
          console.error('Error al actualizar suscripción a past_due:', error)
          throw error
        }
        break
      }

      default:
        console.log(`Evento no manejado: ${event.type}`)
    }

    return NextResponse.json({
      success: true,
      received: true,
    })

  } catch (error) {
    console.error('Error procesando webhook:', error)
    return NextResponse.json(
      { error: 'Error procesando webhook' },
      { status: 500 }
    )
  }
}

// Función auxiliar para actualizar analytics
async function updateCreatorAnalytics(
  creatorId: string,
  metric: 'new_subscriber' | 'canceled_subscription' | 'revenue',
  value: number = 1
) {
  const supabase = await createServerAdminClient()
  const today = new Date().toISOString().split('T')[0]

  // Buscar registro de analytics para hoy
  const { data: existing } = await supabase
    .from('analytics')
    .select('*')
    .eq('creator_id', creatorId)
    .eq('date', today)
    .single()

  if (existing) {
    // Actualizar registro existente
    const updates: any = {}
    
    switch (metric) {
      case 'new_subscriber':
        updates.new_subscribers = (existing.new_subscribers || 0) + value
        break
      case 'canceled_subscription':
        updates.canceled_subscriptions = (existing.canceled_subscriptions || 0) + value
        break
      case 'revenue':
        updates.revenue = (existing.revenue || 0) + value
        break
    }

    await supabase
      .from('analytics')
      .update(updates)
      .eq('id', existing.id)
  } else {
    // Crear nuevo registro
    const newRecord: any = {
      creator_id: creatorId,
      date: today,
      views: 0,
      unique_visitors: 0,
      new_subscribers: 0,
      canceled_subscriptions: 0,
      revenue: 0,
    }

    switch (metric) {
      case 'new_subscriber':
        newRecord.new_subscribers = value
        break
      case 'canceled_subscription':
        newRecord.canceled_subscriptions = value
        break
      case 'revenue':
        newRecord.revenue = value
        break
    }

    await supabase
      .from('analytics')
      .insert(newRecord)
  }
}