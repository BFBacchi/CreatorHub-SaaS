import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getPublicEnv, getServerEnv } from "@/lib/env";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const publicEnv = getPublicEnv();
  const serverEnv = getServerEnv();
  const stripe = new Stripe(serverEnv.STRIPE_SECRET_KEY, { apiVersion: "2025-09-30.clover" });
  const supabase = await getSupabaseServerClient();

  const { price_id, creator_id } = await req.json();
  if (!price_id || !creator_id) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let stripeCustomerId: string | null = null;
  // look up existing customer
  const { data: existingSub } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("subscriber_id", user.id)
    .eq("creator_id", creator_id)
    .eq("status", "active")
    .maybeSingle();

  if (existingSub?.stripe_customer_id) stripeCustomerId = existingSub.stripe_customer_id;

  if (!stripeCustomerId) {
    const customer = await stripe.customers.create({ email: user.email ?? undefined, metadata: { subscriber_id: user.id } });
    stripeCustomerId = customer.id;
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: stripeCustomerId,
    line_items: [{ price: price_id, quantity: 1 }],
    success_url: `${publicEnv.NEXT_PUBLIC_SITE_URL}/dashboard?success=1`,
    cancel_url: `${publicEnv.NEXT_PUBLIC_SITE_URL}/dashboard?canceled=1`,
    metadata: { creator_id },
  });

  return NextResponse.json({ url: session.url }, { status: 200 });
}
