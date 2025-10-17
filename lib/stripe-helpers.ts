import { stripe } from './stripe'
import { supabaseAdmin } from './supabase'

export async function createStripeCustomer(email: string, userId: string) {
  try {
    const customer = await stripe.customers.create({
      email,
      metadata: {
        user_id: userId
      }
    })

    return customer
  } catch (error) {
    console.error('Error creating Stripe customer:', error)
    throw error
  }
}

export async function getStripeCustomer(userId: string) {
  try {
    const customers = await stripe.customers.list({
      limit: 1,
      email: undefined // We'll search by metadata
    })

    // Find customer by user_id in metadata
    const customer = customers.data.find(c => c.metadata.user_id === userId)
    
    if (!customer) {
      return null
    }

    return customer
  } catch (error) {
    console.error('Error getting Stripe customer:', error)
    return null
  }
}

export async function createCheckoutSession({
  customerId,
  priceId,
  creatorId,
  subscriberId,
  planType,
  successUrl,
  cancelUrl
}: {
  customerId: string
  priceId: string
  creatorId: string
  subscriberId: string
  planType: 'monthly' | 'yearly'
  successUrl: string
  cancelUrl: string
}) {
  try {
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        creator_id: creatorId,
        subscriber_id: subscriberId,
        plan_type: planType
      }
    })

    return session
  } catch (error) {
    console.error('Error creating checkout session:', error)
    throw error
  }
}

export async function getSubscription(subscriptionId: string) {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId)
    return subscription
  } catch (error) {
    console.error('Error getting subscription:', error)
    return null
  }
}

export async function cancelSubscription(subscriptionId: string) {
  try {
    const subscription = await stripe.subscriptions.cancel(subscriptionId)
    return subscription
  } catch (error) {
    console.error('Error canceling subscription:', error)
    throw error
  }
}

export async function updateSubscriptionStatus(subscriptionId: string, status: string) {
  try {
    const { error } = await supabaseAdmin
      .from('subscriptions')
      .update({
        status,
        updated_at: new Date().toISOString()
      })
      .eq('stripe_subscription_id', subscriptionId)

    if (error) {
      console.error('Error updating subscription status:', error)
      throw error
    }

    return true
  } catch (error) {
    console.error('Error in updateSubscriptionStatus:', error)
    throw error
  }
}

export async function getSubscriptionByStripeId(stripeSubscriptionId: string) {
  try {
    const { data, error } = await supabaseAdmin
      .from('subscriptions')
      .select(`
        *,
        creator_profiles (
          id,
          display_name,
          slug
        ),
        users!subscriptions_subscriber_id_fkey (
          email
        )
      `)
      .eq('stripe_subscription_id', stripeSubscriptionId)
      .single()

    if (error) {
      console.error('Error getting subscription by Stripe ID:', error)
      return null
    }

    return data
  } catch (error) {
    console.error('Error in getSubscriptionByStripeId:', error)
    return null
  }
}

export async function createPrice(amount: number, currency: string = 'usd', interval: 'month' | 'year') {
  try {
    const price = await stripe.prices.create({
      unit_amount: amount * 100, // Convert to cents
      currency,
      recurring: {
        interval
      },
      product_data: {
        name: `CreatorHub ${interval === 'month' ? 'Monthly' : 'Yearly'} Plan`
      }
    })

    return price
  } catch (error) {
    console.error('Error creating price:', error)
    throw error
  }
}

export async function getPrices() {
  try {
    const prices = await stripe.prices.list({
      active: true,
      type: 'recurring'
    })

    return prices.data
  } catch (error) {
    console.error('Error getting prices:', error)
    return []
  }
}

export async function createPaymentIntent(amount: number, currency: string = 'usd', metadata: Record<string, string> = {}) {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Convert to cents
      currency,
      metadata
    })

    return paymentIntent
  } catch (error) {
    console.error('Error creating payment intent:', error)
    throw error
  }
}

export async function getPaymentIntent(paymentIntentId: string) {
  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
    return paymentIntent
  } catch (error) {
    console.error('Error getting payment intent:', error)
    return null
  }
}