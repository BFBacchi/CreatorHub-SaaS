/**
 * POST /api/webhooks/stripe
 * Webhook para recibir eventos de Stripe
 * Maneja eventos de suscripciones: creación, actualización, cancelación, pagos
 */

import { NextRequest } from 'next/server';
import Stripe from 'stripe';
import { verifyStripeWebhook } from '@/lib/stripe';
import { createAdminSupabaseClient } from '@/lib/supabase';

// Desactivar el body parser de Next.js para webhooks
export const runtime = 'edge';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return Response.json(
      { error: 'No se encontró la firma del webhook' },
      { status: 400 }
    );
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET no está configurado');
    return Response.json(
      { error: 'Configuración inválida' },
      { status: 500 }
    );
  }

  let event: Stripe.Event;

  try {
    event = verifyStripeWebhook(body, signature, webhookSecret);
  } catch (error) {
    console.error('Error verificando webhook:', error);
    return Response.json(
      { error: 'Firma inválida' },
      { status: 400 }
    );
  }

  const supabase = createAdminSupabaseClient();

  try {
    switch (event.type) {
      // Suscripción creada o actualizada
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        
        if (session.mode === 'subscription' && session.subscription) {
          const subscriberId = session.metadata?.subscriber_id;
          const creatorId = session.metadata?.creator_id;
          const planType = session.metadata?.plan_type || 'monthly';

          if (!subscriberId || !creatorId) {
            console.error('Metadata incompleta en el webhook');
            break;
          }

          // Crear o actualizar suscripción en la base de datos
          const { error } = await supabase
            .from('subscriptions')
            .upsert({
              subscriber_id: subscriberId,
              creator_id: creatorId,
              stripe_customer_id: session.customer as string,
              stripe_subscription_id: session.subscription as string,
              status: 'active',
              plan_type: planType as 'monthly' | 'yearly',
              current_period_start: new Date().toISOString(),
              current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            }, {
              onConflict: 'subscriber_id,creator_id',
            });

          if (error) {
            console.error('Error al crear suscripción:', error);
          } else {
            console.log('Suscripción creada exitosamente');
          }
        }
        break;
      }

      // Suscripción actualizada
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;

        const { error } = await supabase
          .from('subscriptions')
          .update({
            status: subscription.status as 'active' | 'canceled' | 'past_due' | 'incomplete',
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id);

        if (error) {
          console.error('Error al actualizar suscripción:', error);
        } else {
          console.log('Suscripción actualizada:', subscription.id);
        }
        break;
      }

      // Suscripción cancelada
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;

        const { error } = await supabase
          .from('subscriptions')
          .update({
            status: 'canceled',
          })
          .eq('stripe_subscription_id', subscription.id);

        if (error) {
          console.error('Error al cancelar suscripción:', error);
        } else {
          console.log('Suscripción cancelada:', subscription.id);
        }
        break;
      }

      // Pago exitoso (actualizar revenue)
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;

        if (invoice.subscription) {
          // Obtener la suscripción de la base de datos
          const { data: subscription } = await supabase
            .from('subscriptions')
            .select('creator_id')
            .eq('stripe_subscription_id', invoice.subscription as string)
            .single();

          if (subscription) {
            // Actualizar revenue del creador
            const amount = (invoice.amount_paid || 0) / 100; // Convertir de centavos

            const { data: analytics } = await supabase
              .from('analytics')
              .select('revenue')
              .eq('creator_id', subscription.creator_id)
              .single();

            if (analytics) {
              await supabase
                .from('analytics')
                .update({
                  revenue: (analytics.revenue || 0) + amount,
                })
                .eq('creator_id', subscription.creator_id);

              console.log(`Revenue actualizado: +${amount} para creator ${subscription.creator_id}`);
            }
          }
        }
        break;
      }

      // Pago fallido
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;

        if (invoice.subscription) {
          const { error } = await supabase
            .from('subscriptions')
            .update({
              status: 'past_due',
            })
            .eq('stripe_subscription_id', invoice.subscription as string);

          if (error) {
            console.error('Error al actualizar estado de suscripción:', error);
          } else {
            console.log('Suscripción marcada como past_due');
          }
        }
        break;
      }

      default:
        console.log(`Evento no manejado: ${event.type}`);
    }

    return Response.json({ received: true });

  } catch (error) {
    console.error('Error procesando webhook:', error);
    return Response.json(
      { error: 'Error procesando webhook' },
      { status: 500 }
    );
  }
}
