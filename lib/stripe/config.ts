import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY no está configurada')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
  typescript: true,
})

// Configuración de planes de suscripción
export const SUBSCRIPTION_PLANS = {
  basic: {
    name: 'Plan Básico',
    description: 'Acceso a contenido básico',
    features: [
      'Acceso a posts básicos',
      'Soporte por email',
      'Actualizaciones mensuales'
    ],
    priceMonthly: 999, // $9.99 en centavos
    stripePriceId: process.env.STRIPE_BASIC_PRICE_ID || '',
  },
  premium: {
    name: 'Plan Premium',
    description: 'Acceso completo a todo el contenido',
    features: [
      'Acceso a todo el contenido',
      'Contenido exclusivo',
      'Soporte prioritario',
      'Acceso anticipado',
      'Sesiones en vivo mensuales'
    ],
    priceMonthly: 1999, // $19.99 en centavos
    stripePriceId: process.env.STRIPE_PREMIUM_PRICE_ID || '',
  },
}

// Función para crear un cliente de Stripe
export async function createStripeCustomer(
  email: string,
  userId: string
): Promise<Stripe.Customer> {
  const customer = await stripe.customers.create({
    email,
    metadata: {
      userId,
    },
  })
  
  return customer
}

// Función para crear una sesión de checkout
export async function createCheckoutSession(
  customerId: string,
  priceId: string,
  creatorId: string,
  subscriberId: string,
  successUrl: string,
  cancelUrl: string
): Promise<Stripe.Checkout.Session> {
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
      creatorId,
      subscriberId,
    },
    subscription_data: {
      metadata: {
        creatorId,
        subscriberId,
      },
    },
  })
  
  return session
}

// Función para cancelar una suscripción
export async function cancelSubscription(
  subscriptionId: string
): Promise<Stripe.Subscription> {
  const subscription = await stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: true,
  })
  
  return subscription
}

// Función para obtener información de una suscripción
export async function getSubscription(
  subscriptionId: string
): Promise<Stripe.Subscription | null> {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId)
    return subscription
  } catch (error) {
    console.error('Error al obtener suscripción:', error)
    return null
  }
}

// Función para crear un portal de cliente
export async function createCustomerPortal(
  customerId: string,
  returnUrl: string
): Promise<Stripe.BillingPortal.Session> {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  })
  
  return session
}