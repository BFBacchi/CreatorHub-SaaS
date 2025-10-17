import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getServerEnv } from "@/lib/env";
import { Resend } from "resend";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const env = getServerEnv();
  const body = await req.text();
  const signature = (req.headers.get("stripe-signature") || "").toString();
  const stripe = new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: "2025-09-30.clover" });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Webhook Error: ${message}` }, { status: 400 });
  }

  const supabase = await getSupabaseServerClient();
  const resend = new Resend(env.RESEND_API_KEY);

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const creatorId = session.metadata?.creator_id as string | undefined;
      const stripeSubscriptionId = session.subscription?.toString();

      if (creatorId && session.customer && stripeSubscriptionId) {
        const stripeCustomerId = session.customer.toString();
        const subscriberId = session.customer_details?.email ?? null;

        // subscriberId should map to user id; in real setup, store mapping in metadata
        // For demo, we cannot resolve user id from email without service role

        await supabase
          .from("subscriptions")
          .insert({
            subscriber_id: subscriberId, // placeholder; adjust per your auth mapping
            creator_id: creatorId,
            stripe_customer_id: stripeCustomerId,
            stripe_subscription_id: stripeSubscriptionId,
            status: "active",
            plan_type: "default",
          });
      }
      break;
    }
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      await supabase
        .from("subscriptions")
        .update({ status: "canceled" })
        .eq("stripe_subscription_id", subscription.id);
      break;
    }
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.customer_details?.email) {
        await resend.emails.send({
          from: "CreatorHub <noreply@creatorhub.app>",
          to: session.customer_details.email,
          subject: "¡Gracias por suscribirte!",
          html: `<div style=\"font-family:Inter,Arial,sans-serif;padding:24px\"><h1>Bienvenido a CreatorHub</h1><p>Tu suscripción está activa.</p></div>`,
        });
      }
    }
  } catch {
    // swallow email errors in webhook
  }

  return NextResponse.json({ received: true });
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
