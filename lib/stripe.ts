import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

export const STRIPE_PRICE_IDS = {
  MONTHLY: process.env.STRIPE_MONTHLY_PRICE_ID || 'price_monthly',
  YEARLY: process.env.STRIPE_YEARLY_PRICE_ID || 'price_yearly',
} as const

export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET!