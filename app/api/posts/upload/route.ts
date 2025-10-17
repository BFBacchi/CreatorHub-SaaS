/**
 * POST /api/posts/upload
 * Sube un archivo a Supabase Storage y crea un post
 */

import { NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { createPostSchema } from '@/lib/validations';
import { handleApiError, AuthError, ValidationError } from '@/lib/errors';

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient();

    // Verificar autenticación
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      throw new AuthError('Debes iniciar sesión');
    }

    // Obtener el perfil de creador
    const { data: creatorProfile, error: profileError } = await supabase
      .from('creator_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (profileError || !creatorProfile) {
      throw new AuthError('Solo los creadores pueden subir contenido');
    }

    // Parsear form data
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string | null;
    const type = formData.get('type') as string;
    const isPremium = formData.get('isPremium') === 'true';
    const published = formData.get('published') === 'true';

    if (!file) {
      throw new ValidationError('Debes subir un archivo');
    }

    // Validar datos del post
    const validatedData = createPostSchema.parse({
      title,
      description,
      type,
      isPremium,
      published,
    });

    // Subir archivo a Supabase Storage
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${Date.now()}.${fileExt}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('posts')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Error al subir archivo: ${uploadError.message}`);
    }

    // Obtener URL pública del archivo
    const { data: { publicUrl } } = supabase.storage
      .from('posts')
      .getPublicUrl(uploadData.path);

    // Crear post en la base de datos
    const { data: post, error: postError } = await supabase
      .from('posts')
      .insert({
        creator_id: creatorProfile.id,
        title: validatedData.title,
        description: validatedData.description || null,
        content_url: publicUrl,
        type: validatedData.type,
        is_premium: validatedData.isPremium,
        published: validatedData.published,
      })
      .select()
      .single();

    if (postError) {
      // Si falla la creación del post, eliminar el archivo subido
      await supabase.storage.from('posts').remove([uploadData.path]);
      throw new Error(postError.message);
    }

    return Response.json({
      success: true,
      data: post,
      message: 'Contenido subido exitosamente',
    }, { status: 201 });

  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * GET /api/posts/upload
 * Obtiene todos los posts del creador autenticado
 */
export async function GET() {
  try {
    const supabase = createServerSupabaseClient();

    // Verificar autenticación
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      throw new AuthError();
    }

    // Obtener el perfil de creador
    const { data: creatorProfile, error: profileError } = await supabase
      .from('creator_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (profileError || !creatorProfile) {
      throw new AuthError('Solo los creadores pueden ver esta información');
    }

    // Obtener posts del creador
    const { data: posts, error } = await supabase
      .from('posts')
      .select('*')
      .eq('creator_id', creatorProfile.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return Response.json({
      success: true,
      data: posts,
    });

  } catch (error) {
    return handleApiError(error);
  }
}
