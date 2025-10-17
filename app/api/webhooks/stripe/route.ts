import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { stripe } from '@/lib/stripe/config'
import { supabaseAdmin } from '@/lib/supabase/admin'
import Stripe from 'stripe'

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = headers().get('stripe-signature')!

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err) {
      console.error('Webhook signature verification failed:', err)
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      )
    }

    console.log('Received Stripe webhook:', event.type)

    switch (event.type) {
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        await handlePaymentSucceeded(invoice)
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        await handlePaymentFailed(invoice)
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        await handleSubscriptionUpdated(subscription)
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        await handleSubscriptionDeleted(subscription)
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })

  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    )
  }
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice) {
  if (!invoice.subscription) return

  const { data: subscription, error } = await supabaseAdmin
    .from('subscriptions')
    .update({
      status: 'active',
      current_period_start: new Date(invoice.period_start * 1000).toISOString(),
      current_period_end: new Date(invoice.period_end * 1000).toISOString(),
    })
    .eq('stripe_subscription_id', invoice.subscription as string)
    .select()
    .single()

  if (error) {
    console.error('Error updating subscription after payment success:', error)
    return
  }

  // Update analytics revenue
  const revenue = invoice.amount_paid || 0
  const creatorId = subscription.creator_id

  await updateCreatorRevenue(creatorId, revenue)

  console.log(`Payment succeeded for subscription ${subscription.id}`)
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  if (!invoice.subscription) return

  const { error } = await supabaseAdmin
    .from('subscriptions')
    .update({ status: 'past_due' })
    .eq('stripe_subscription_id', invoice.subscription as string)

  if (error) {
    console.error('Error updating subscription after payment failure:', error)
    return
  }

  console.log(`Payment failed for subscription ${invoice.subscription}`)
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const status = mapStripeStatusToDb(subscription.status)

  const { error } = await supabaseAdmin
    .from('subscriptions')
    .update({
      status,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
    })
    .eq('stripe_subscription_id', subscription.id)

  if (error) {
    console.error('Error updating subscription:', error)
    return
  }

  console.log(`Subscription updated: ${subscription.id} - ${status}`)
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const { error } = await supabaseAdmin
    .from('subscriptions')
    .update({ status: 'canceled' })
    .eq('stripe_subscription_id', subscription.id)

  if (error) {
    console.error('Error canceling subscription:', error)
    return
  }

  console.log(`Subscription canceled: ${subscription.id}`)
}

async function updateCreatorRevenue(creatorId: string, amount: number) {
  const now = new Date()
  const periodStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  // Update or insert analytics record
  const { error } = await supabaseAdmin
    .from('analytics')
    .upsert({
      creator_id: creatorId,
      revenue: amount,
      period_start: periodStart.toISOString(),
      period_end: periodEnd.toISOString(),
    }, {
      onConflict: 'creator_id,period_start,period_end',
      ignoreDuplicates: false,
    })

  if (error) {
    console.error('Error updating creator revenue:', error)
  }
}

function mapStripeStatusToDb(stripeStatus: Stripe.Subscription.Status): 'active' | 'canceled' | 'past_due' | 'unpaid' {
  switch (stripeStatus) {
    case 'active':
      return 'active'
    case 'canceled':
    case 'incomplete_expired':
      return 'canceled'
    case 'past_due':
      return 'past_due'
    case 'incomplete':
    case 'unpaid':
      return 'unpaid'
    default:
      return 'unpaid'
  }
}