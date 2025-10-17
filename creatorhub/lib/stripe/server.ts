import Stripe from "stripe";
import { getEnv } from "@/lib/env";

let stripeClient: Stripe | null = null;

export function getStripeServer(): Stripe {
  if (stripeClient) return stripeClient;
  const { STRIPE_SECRET_KEY } = getEnv();
  stripeClient = new Stripe(STRIPE_SECRET_KEY, {
    apiVersion: "2024-06-20",
  });
  return stripeClient;
}
