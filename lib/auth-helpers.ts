/**
 * Helpers de autenticación para Server Components y API Routes
 */

import { createServerSupabaseClient } from './supabase';
import { AuthError } from './errors';

/**
 * Requiere autenticación en Server Components o API Routes
 * Lanza AuthError si no está autenticado
 */
export async function requireAuth() {
  const supabase = createServerSupabaseClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    throw new AuthError('Debes iniciar sesión');
  }

  return user;
}

/**
 * Requiere que el usuario sea creador
 */
export async function requireCreator() {
  const user = await requireAuth();
  const supabase = createServerSupabaseClient();

  const { data: userRole } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!userRole || userRole.role !== 'creator') {
    throw new AuthError('Solo los creadores pueden acceder a esta función');
  }

  // Obtener perfil de creador
  const { data: creatorProfile } = await supabase
    .from('creator_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();

  return { user, creatorProfile };
}

/**
 * Verifica si el usuario puede acceder a un post
 */
export async function canAccessPost(postId: string): Promise<boolean> {
  const supabase = createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return false;

  // Obtener el post
  const { data: post } = await supabase
    .from('posts')
    .select('*, creator:creator_profiles(*)')
    .eq('id', postId)
    .single();

  if (!post) return false;

  // Si el post no es premium, todos pueden acceder
  if (!post.is_premium) return true;

  // Si el usuario es el creador del post
  if (post.creator.user_id === user.id) return true;

  // Verificar si está suscrito
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('status')
    .eq('subscriber_id', user.id)
    .eq('creator_id', post.creator_id)
    .single();

  return subscription?.status === 'active';
}
