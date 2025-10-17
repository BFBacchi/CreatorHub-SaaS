/**
 * GET /api/analytics
 * Obtiene las métricas del creador autenticado
 */

import { createServerSupabaseClient } from '@/lib/supabase';
import { handleApiError } from '@/lib/errors';
import { requireCreator } from '@/lib/auth-helpers';

export async function GET() {
  try {
    const { creatorProfile } = await requireCreator();
    const supabase = createServerSupabaseClient();

    // Obtener analytics
    const { data: analytics, error } = await supabase
      .from('analytics')
      .select('*')
      .eq('creator_id', creatorProfile.id)
      .single();

    if (error) {
      throw new Error(error.message);
    }

    // Obtener suscripciones activas
    const { data: subscriptions } = await supabase
      .from('subscriptions')
      .select('*, subscriber:users(email)')
      .eq('creator_id', creatorProfile.id)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    // Calcular MRR (Monthly Recurring Revenue)
    const mrr = analytics.subscribers_count * creatorProfile.subscription_price;

    return Response.json({
      success: true,
      data: {
        analytics,
        subscriptions,
        mrr,
      },
    });

  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * PUT /api/analytics
 * Incrementa las vistas del perfil del creador
 */
export async function PUT(request: Request) {
  try {
    const supabase = createServerSupabaseClient();
    const body = await request.json();
    const { creatorId } = body;

    if (!creatorId) {
      return Response.json(
        { error: 'creator_id es requerido' },
        { status: 400 }
      );
    }

    // Incrementar contador de vistas
    const { data, error } = await supabase.rpc('increment_views', {
      creator_id_param: creatorId,
    });

    if (error) {
      // Si la función no existe, hacer update manual
      await supabase
        .from('analytics')
        .update({
          views: supabase.sql`views + 1`,
        })
        .eq('creator_id', creatorId);
    }

    return Response.json({
      success: true,
      message: 'Vista registrada',
    });

  } catch (error) {
    return handleApiError(error);
  }
}
