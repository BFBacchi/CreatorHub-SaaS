/**
 * POST /api/subscriptions/create
 * Crea una sesión de checkout de Stripe para suscribirse a un creador
 */

import { NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { createSubscriptionSchema } from '@/lib/validations';
import { handleApiError, AuthError, ConflictError, NotFoundError } from '@/lib/errors';
import { createCheckoutSession, createStripeCustomer } from '@/lib/stripe';

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient();

    // Verificar autenticación
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      throw new AuthError('Debes iniciar sesión para suscribirte');
    }

    // Validar body
    const body = await request.json();
    const validatedData = createSubscriptionSchema.parse(body);

    // Verificar que el creador existe
    const { data: creatorProfile, error: creatorError } = await supabase
      .from('creator_profiles')
      .select('*')
      .eq('id', validatedData.creatorId)
      .single();

    if (creatorError || !creatorProfile) {
      throw new NotFoundError('Creador no encontrado');
    }

    // Verificar que no intenta suscribirse a sí mismo
    if (creatorProfile.user_id === user.id) {
      throw new ConflictError('No puedes suscribirte a tu propio contenido');
    }

    // Verificar si ya está suscrito
    const { data: existingSubscription } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('subscriber_id', user.id)
      .eq('creator_id', validatedData.creatorId)
      .eq('status', 'active')
      .single();

    if (existingSubscription) {
      throw new ConflictError('Ya estás suscrito a este creador');
    }

    // Obtener o crear customer de Stripe
    let stripeCustomerId: string;

    const { data: userData } = await supabase
      .from('users')
      .select('email')
      .eq('id', user.id)
      .single();

    // Por ahora, creamos un nuevo customer (en producción, deberías guardar esto)
    const customer = await createStripeCustomer({
      email: userData?.email || user.email || '',
      name: user.email || '',
      metadata: {
        user_id: user.id,
      },
    });

    stripeCustomerId = customer.id;

    // Crear sesión de checkout
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const checkoutSession = await createCheckoutSession({
      priceId: creatorProfile.stripe_account_id || '', // Aquí guardamos el price_id
      customerId: stripeCustomerId,
      successUrl: `${appUrl}/${creatorProfile.slug}?success=true`,
      cancelUrl: `${appUrl}/${creatorProfile.slug}?canceled=true`,
      metadata: {
        subscriber_id: user.id,
        creator_id: creatorProfile.id,
        plan_type: validatedData.planType,
      },
    });

    return Response.json({
      success: true,
      data: {
        sessionId: checkoutSession.id,
        url: checkoutSession.url,
      },
      message: 'Sesión de pago creada',
    });

  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * GET /api/subscriptions/create
 * Obtiene las suscripciones del usuario autenticado
 */
export async function GET() {
  try {
    const supabase = createServerSupabaseClient();

    // Verificar autenticación
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      throw new AuthError();
    }

    // Obtener suscripciones del usuario
    const { data: subscriptions, error } = await supabase
      .from('subscriptions')
      .select(`
        *,
        creator:creator_profiles(*)
      `)
      .eq('subscriber_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return Response.json({
      success: true,
      data: subscriptions,
    });

  } catch (error) {
    return handleApiError(error);
  }
}
