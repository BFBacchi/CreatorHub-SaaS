-- Funciones adicionales para Supabase

-- Función para incrementar vistas de un creador
CREATE OR REPLACE FUNCTION increment_views(creator_id_param UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.analytics
  SET views = views + 1,
      updated_at = NOW()
  WHERE creator_id = creator_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para obtener estadísticas de un creador
CREATE OR REPLACE FUNCTION get_creator_stats(creator_id_param UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_subscribers', COUNT(DISTINCT s.subscriber_id),
    'active_subscribers', COUNT(DISTINCT s.subscriber_id) FILTER (WHERE s.status = 'active'),
    'total_posts', COUNT(DISTINCT p.id),
    'published_posts', COUNT(DISTINCT p.id) FILTER (WHERE p.published = true),
    'total_revenue', COALESCE(a.revenue, 0),
    'total_views', COALESCE(a.views, 0)
  ) INTO result
  FROM public.creator_profiles cp
  LEFT JOIN public.subscriptions s ON s.creator_id = cp.id
  LEFT JOIN public.posts p ON p.creator_id = cp.id
  LEFT JOIN public.analytics a ON a.creator_id = cp.id
  WHERE cp.id = creator_id_param
  GROUP BY a.revenue, a.views;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para verificar acceso a contenido premium
CREATE OR REPLACE FUNCTION can_access_premium_content(
  user_id_param UUID,
  creator_id_param UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  is_subscribed BOOLEAN;
  is_owner BOOLEAN;
BEGIN
  -- Verificar si es el dueño del contenido
  SELECT EXISTS(
    SELECT 1 FROM public.creator_profiles
    WHERE id = creator_id_param AND user_id = user_id_param
  ) INTO is_owner;
  
  IF is_owner THEN
    RETURN true;
  END IF;
  
  -- Verificar si está suscrito
  SELECT EXISTS(
    SELECT 1 FROM public.subscriptions
    WHERE subscriber_id = user_id_param 
    AND creator_id = creator_id_param
    AND status = 'active'
  ) INTO is_subscribed;
  
  RETURN is_subscribed;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
