/**
 * Utilidades de Stripe para CreatorHub
 * Manejo de suscripciones y pagos
 */

import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY no está definida');
}

// Inicializar cliente de Stripe
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
  typescript: true,
});

/**
 * Crea un Customer en Stripe
 */
export async function createStripeCustomer(params: {
  email: string;
  name?: string;
  metadata?: Record<string, string>;
}): Promise<Stripe.Customer> {
  return await stripe.customers.create({
    email: params.email,
    name: params.name,
    metadata: params.metadata,
  });
}

/**
 * Crea una suscripción en Stripe
 */
export async function createStripeSubscription(params: {
  customerId: string;
  priceId: string;
  metadata?: Record<string, string>;
}): Promise<Stripe.Subscription> {
  return await stripe.subscriptions.create({
    customer: params.customerId,
    items: [{ price: params.priceId }],
    payment_behavior: 'default_incomplete',
    payment_settings: { save_default_payment_method: 'on_subscription' },
    expand: ['latest_invoice.payment_intent'],
    metadata: params.metadata,
  });
}

/**
 * Crea un Price en Stripe para un creador
 */
export async function createStripePrice(params: {
  amount: number;
  currency: string;
  interval: 'month' | 'year';
  productName: string;
  metadata?: Record<string, string>;
}): Promise<Stripe.Price> {
  // Primero crear el producto
  const product = await stripe.products.create({
    name: params.productName,
    metadata: params.metadata,
  });

  // Luego crear el precio
  return await stripe.prices.create({
    product: product.id,
    unit_amount: params.amount * 100, // Convertir a centavos
    currency: params.currency,
    recurring: { interval: params.interval },
    metadata: params.metadata,
  });
}

/**
 * Cancela una suscripción en Stripe
 */
export async function cancelStripeSubscription(
  subscriptionId: string
): Promise<Stripe.Subscription> {
  return await stripe.subscriptions.cancel(subscriptionId);
}

/**
 * Obtiene información de una suscripción
 */
export async function getStripeSubscription(
  subscriptionId: string
): Promise<Stripe.Subscription> {
  return await stripe.subscriptions.retrieve(subscriptionId);
}

/**
 * Crea un Checkout Session para nueva suscripción
 */
export async function createCheckoutSession(params: {
  priceId: string;
  customerId?: string;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
}): Promise<Stripe.Checkout.Session> {
  return await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    customer: params.customerId,
    line_items: [
      {
        price: params.priceId,
        quantity: 1,
      },
    ],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    metadata: params.metadata,
  });
}

/**
 * Crea un Portal Session para gestionar suscripción
 */
export async function createPortalSession(params: {
  customerId: string;
  returnUrl: string;
}): Promise<Stripe.BillingPortal.Session> {
  return await stripe.billingPortal.sessions.create({
    customer: params.customerId,
    return_url: params.returnUrl,
  });
}

/**
 * Verifica el webhook signature de Stripe
 */
export function verifyStripeWebhook(
  payload: string | Buffer,
  signature: string,
  secret: string
): Stripe.Event {
  return stripe.webhooks.constructEvent(payload, signature, secret);
}
