import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
  typescript: true,
})

export const STRIPE_CONFIG = {
  currency: 'usd',
  plans: {
    monthly: {
      interval: 'month' as const,
      interval_count: 1,
    },
    yearly: {
      interval: 'year' as const,
      interval_count: 1,
    },
  },
} as const