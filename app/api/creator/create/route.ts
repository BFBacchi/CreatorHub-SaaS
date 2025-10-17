/**
 * POST /api/creator/create
 * Crea un perfil de creador para el usuario autenticado
 */

import { NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { createCreatorSchema } from '@/lib/validations';
import { handleApiError, AuthError, ValidationError, ConflictError } from '@/lib/errors';
import { createStripePrice } from '@/lib/stripe';

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient();

    // Verificar autenticación
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      throw new AuthError('Debes iniciar sesión para crear un perfil de creador');
    }

    // Validar body
    const body = await request.json();
    const validatedData = createCreatorSchema.parse(body);

    // Verificar si el usuario ya tiene un perfil de creador
    const { data: existingProfile } = await supabase
      .from('creator_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (existingProfile) {
      throw new ConflictError('Ya tienes un perfil de creador');
    }

    // Verificar si el slug ya existe
    const { data: existingSlug } = await supabase
      .from('creator_profiles')
      .select('id')
      .eq('slug', validatedData.slug)
      .single();

    if (existingSlug) {
      throw new ConflictError('Este slug ya está en uso');
    }

    // Crear precio en Stripe
    const stripePrice = await createStripePrice({
      amount: validatedData.subscriptionPrice,
      currency: validatedData.currency,
      interval: 'month',
      productName: `Suscripción a ${validatedData.displayName}`,
      metadata: {
        creator_slug: validatedData.slug,
        user_id: user.id,
      },
    });

    // Crear perfil de creador
    const { data: creatorProfile, error: createError } = await supabase
      .from('creator_profiles')
      .insert({
        user_id: user.id,
        display_name: validatedData.displayName,
        bio: validatedData.bio || null,
        slug: validatedData.slug,
        subscription_price: validatedData.subscriptionPrice,
        currency: validatedData.currency,
        stripe_account_id: stripePrice.id, // Guardamos el price_id aquí
      })
      .select()
      .single();

    if (createError) {
      throw new Error(createError.message);
    }

    // Actualizar rol del usuario a 'creator'
    await supabase
      .from('users')
      .update({ role: 'creator' })
      .eq('id', user.id);

    return Response.json({
      success: true,
      data: creatorProfile,
      message: 'Perfil de creador creado exitosamente',
    }, { status: 201 });

  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * GET /api/creator/create
 * Obtiene el perfil del creador autenticado
 */
export async function GET() {
  try {
    const supabase = createServerSupabaseClient();

    // Verificar autenticación
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      throw new AuthError();
    }

    // Obtener perfil de creador
    const { data: creatorProfile, error } = await supabase
      .from('creator_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error) {
      return Response.json({
        success: false,
        data: null,
        message: 'No tienes un perfil de creador',
      }, { status: 404 });
    }

    return Response.json({
      success: true,
      data: creatorProfile,
    });

  } catch (error) {
    return handleApiError(error);
  }
}
