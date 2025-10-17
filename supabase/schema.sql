-- CreatorHub Database Schema
-- Ejecutar este script en el SQL Editor de Supabase

-- =====================================================
-- TABLAS PRINCIPALES
-- =====================================================

-- Tabla: users (extender auth.users de Supabase)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'subscriber' CHECK (role IN ('creator', 'subscriber', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: creator_profiles
CREATE TABLE IF NOT EXISTS public.creator_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  bio TEXT,
  slug TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  banner_url TEXT,
  stripe_account_id TEXT,
  subscription_price DECIMAL(10, 2) DEFAULT 9.99,
  currency TEXT DEFAULT 'usd',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: posts
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES public.creator_profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  content_url TEXT,
  type TEXT NOT NULL CHECK (type IN ('video', 'pdf', 'image', 'audio', 'text')),
  is_premium BOOLEAN DEFAULT true,
  published BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: subscriptions
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscriber_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  creator_id UUID REFERENCES public.creator_profiles(id) ON DELETE CASCADE NOT NULL,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due', 'incomplete')),
  plan_type TEXT NOT NULL DEFAULT 'monthly' CHECK (plan_type IN ('monthly', 'yearly')),
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(subscriber_id, creator_id)
);

-- Tabla: analytics
CREATE TABLE IF NOT EXISTS public.analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES public.creator_profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
  views INTEGER DEFAULT 0,
  subscribers_count INTEGER DEFAULT 0,
  revenue DECIMAL(10, 2) DEFAULT 0.00,
  posts_count INTEGER DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- ÍNDICES PARA MEJORAR RENDIMIENTO
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_creator_profiles_slug ON public.creator_profiles(slug);
CREATE INDEX IF NOT EXISTS idx_creator_profiles_user_id ON public.creator_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_creator_id ON public.posts(creator_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_subscriber_id ON public.subscriptions(subscriber_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_creator_id ON public.subscriptions(creator_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id ON public.subscriptions(stripe_subscription_id);

-- =====================================================
-- TRIGGERS PARA ACTUALIZAR updated_at
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_creator_profiles_updated_at BEFORE UPDATE ON public.creator_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Habilitar RLS en todas las tablas
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;

-- Políticas para USERS
CREATE POLICY "Los usuarios pueden ver su propio perfil"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Los usuarios pueden actualizar su propio perfil"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- Políticas para CREATOR_PROFILES
CREATE POLICY "Todos pueden ver perfiles de creadores"
  ON public.creator_profiles FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Los creadores pueden crear su propio perfil"
  ON public.creator_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Los creadores pueden actualizar su propio perfil"
  ON public.creator_profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Políticas para POSTS
CREATE POLICY "Todos pueden ver posts publicados"
  ON public.posts FOR SELECT
  TO public
  USING (published = true);

CREATE POLICY "Los creadores pueden ver sus propios posts"
  ON public.posts FOR SELECT
  USING (creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Los creadores pueden crear posts"
  ON public.posts FOR INSERT
  WITH CHECK (creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Los creadores pueden actualizar sus posts"
  ON public.posts FOR UPDATE
  USING (creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Los creadores pueden eliminar sus posts"
  ON public.posts FOR DELETE
  USING (creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = auth.uid()));

-- Políticas para SUBSCRIPTIONS
CREATE POLICY "Los usuarios pueden ver sus propias suscripciones"
  ON public.subscriptions FOR SELECT
  USING (auth.uid() = subscriber_id);

CREATE POLICY "Los creadores pueden ver las suscripciones a su contenido"
  ON public.subscriptions FOR SELECT
  USING (creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = auth.uid()));

-- Políticas para ANALYTICS
CREATE POLICY "Los creadores pueden ver sus propias analíticas"
  ON public.analytics FOR SELECT
  USING (creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Los creadores pueden actualizar sus propias analíticas"
  ON public.analytics FOR UPDATE
  USING (creator_id IN (SELECT id FROM public.creator_profiles WHERE user_id = auth.uid()));

-- =====================================================
-- FUNCIONES AUXILIARES
-- =====================================================

-- Función para crear analytics al crear un creator_profile
CREATE OR REPLACE FUNCTION create_analytics_for_creator()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.analytics (creator_id, views, subscribers_count, revenue, posts_count)
  VALUES (NEW.id, 0, 0, 0.00, 0);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER create_analytics_on_creator_profile
  AFTER INSERT ON public.creator_profiles
  FOR EACH ROW EXECUTE FUNCTION create_analytics_for_creator();

-- Función para actualizar contador de posts
CREATE OR REPLACE FUNCTION update_posts_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.analytics
  SET posts_count = (SELECT COUNT(*) FROM public.posts WHERE creator_id = NEW.creator_id AND published = true)
  WHERE creator_id = NEW.creator_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_posts_count_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION update_posts_count();

-- Función para actualizar contador de suscriptores
CREATE OR REPLACE FUNCTION update_subscribers_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.analytics
  SET subscribers_count = (SELECT COUNT(*) FROM public.subscriptions WHERE creator_id = NEW.creator_id AND status = 'active')
  WHERE creator_id = NEW.creator_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_subscribers_count_trigger
  AFTER INSERT OR UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_subscribers_count();
