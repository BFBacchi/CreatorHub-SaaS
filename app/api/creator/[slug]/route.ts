/**
 * GET /api/creator/[slug]
 * Obtiene el perfil público de un creador por su slug
 */

import { NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { handleApiError, NotFoundError } from '@/lib/errors';

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const supabase = createServerSupabaseClient();
    const { slug } = params;

    // Obtener perfil del creador
    const { data: creatorProfile, error: profileError } = await supabase
      .from('creator_profiles')
      .select('*')
      .eq('slug', slug)
      .single();

    if (profileError || !creatorProfile) {
      throw new NotFoundError('Creador no encontrado');
    }

    // Obtener posts públicos del creador
    const { data: posts, error: postsError } = await supabase
      .from('posts')
      .select('*')
      .eq('creator_id', creatorProfile.id)
      .eq('published', true)
      .order('created_at', { ascending: false });

    if (postsError) {
      throw new Error(postsError.message);
    }

    // Obtener analytics (solo métricas públicas)
    const { data: analytics } = await supabase
      .from('analytics')
      .select('subscribers_count, posts_count')
      .eq('creator_id', creatorProfile.id)
      .single();

    return Response.json({
      success: true,
      data: {
        creator: creatorProfile,
        posts,
        stats: analytics,
      },
    });

  } catch (error) {
    return handleApiError(error);
  }
}
