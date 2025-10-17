-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE user_role AS ENUM ('creator', 'subscriber');
CREATE TYPE post_type AS ENUM ('text', 'video', 'audio', 'pdf', 'image');
CREATE TYPE subscription_status AS ENUM ('active', 'canceled', 'past_due', 'unpaid');
CREATE TYPE plan_type AS ENUM ('monthly', 'yearly');

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    role user_role DEFAULT 'subscriber',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Creator profiles table
CREATE TABLE IF NOT EXISTS public.creator_profiles (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
    display_name TEXT NOT NULL,
    bio TEXT,
    slug TEXT NOT NULL UNIQUE,
    avatar_url TEXT,
    banner_url TEXT,
    stripe_account_id TEXT,
    subscription_price INTEGER, -- Price in cents
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Posts table
CREATE TABLE IF NOT EXISTS public.posts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    creator_id UUID REFERENCES public.creator_profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    content_url TEXT,
    type post_type NOT NULL,
    is_premium BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    subscriber_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    creator_id UUID REFERENCES public.creator_profiles(id) ON DELETE CASCADE,
    stripe_customer_id TEXT NOT NULL,
    stripe_subscription_id TEXT NOT NULL UNIQUE,
    status subscription_status DEFAULT 'active',
    plan_type plan_type NOT NULL,
    current_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    current_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(subscriber_id, creator_id)
);

-- Analytics table
CREATE TABLE IF NOT EXISTS public.analytics (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    creator_id UUID REFERENCES public.creator_profiles(id) ON DELETE CASCADE,
    views INTEGER DEFAULT 0,
    subscribers_count INTEGER DEFAULT 0,
    revenue INTEGER DEFAULT 0, -- Revenue in cents
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(creator_id, period_start, period_end)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_creator_profiles_user_id ON public.creator_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_creator_profiles_slug ON public.creator_profiles(slug);
CREATE INDEX IF NOT EXISTS idx_posts_creator_id ON public.posts(creator_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_subscriptions_subscriber_id ON public.subscriptions(subscriber_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_creator_id ON public.subscriptions(creator_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id ON public.subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_analytics_creator_id ON public.analytics(creator_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_creator_profiles_updated_at BEFORE UPDATE ON public.creator_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON public.posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON public.subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_analytics_updated_at BEFORE UPDATE ON public.analytics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view their own data" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own data" ON public.users FOR UPDATE USING (auth.uid() = id);

-- Creator profiles policies
CREATE POLICY "Anyone can view creator profiles" ON public.creator_profiles FOR SELECT USING (true);
CREATE POLICY "Creators can update their own profile" ON public.creator_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can create their creator profile" ON public.creator_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Posts policies
CREATE POLICY "Anyone can view public posts" ON public.posts FOR SELECT USING (
    NOT is_premium OR 
    EXISTS (
        SELECT 1 FROM public.subscriptions s 
        WHERE s.subscriber_id = auth.uid() 
        AND s.creator_id = posts.creator_id 
        AND s.status = 'active'
    ) OR
    EXISTS (
        SELECT 1 FROM public.creator_profiles cp 
        WHERE cp.id = posts.creator_id 
        AND cp.user_id = auth.uid()
    )
);
CREATE POLICY "Creators can manage their own posts" ON public.posts FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.creator_profiles cp 
        WHERE cp.id = posts.creator_id 
        AND cp.user_id = auth.uid()
    )
);

-- Subscriptions policies
CREATE POLICY "Users can view their own subscriptions" ON public.subscriptions FOR SELECT USING (
    auth.uid() = subscriber_id OR 
    EXISTS (
        SELECT 1 FROM public.creator_profiles cp 
        WHERE cp.id = subscriptions.creator_id 
        AND cp.user_id = auth.uid()
    )
);

-- Analytics policies
CREATE POLICY "Creators can view their own analytics" ON public.analytics FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.creator_profiles cp 
        WHERE cp.id = analytics.creator_id 
        AND cp.user_id = auth.uid()
    )
);

-- Function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, role)
    VALUES (NEW.id, NEW.email, 'subscriber');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user registration
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update analytics when subscription changes
CREATE OR REPLACE FUNCTION public.update_creator_analytics()
RETURNS TRIGGER AS $$
DECLARE
    creator_uuid UUID;
    current_subscribers INTEGER;
BEGIN
    -- Get creator_id from the subscription
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        creator_uuid := NEW.creator_id;
    ELSE
        creator_uuid := OLD.creator_id;
    END IF;
    
    -- Count active subscribers
    SELECT COUNT(*) INTO current_subscribers
    FROM public.subscriptions
    WHERE creator_id = creator_uuid AND status = 'active';
    
    -- Update or insert analytics for current month
    INSERT INTO public.analytics (
        creator_id, 
        subscribers_count, 
        period_start, 
        period_end
    )
    VALUES (
        creator_uuid,
        current_subscribers,
        DATE_TRUNC('month', NOW()),
        DATE_TRUNC('month', NOW()) + INTERVAL '1 month' - INTERVAL '1 day'
    )
    ON CONFLICT (creator_id, period_start, period_end)
    DO UPDATE SET
        subscribers_count = current_subscribers,
        updated_at = NOW();
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update analytics on subscription changes
CREATE TRIGGER update_analytics_on_subscription_change
    AFTER INSERT OR UPDATE OR DELETE ON public.subscriptions
    FOR EACH ROW EXECUTE FUNCTION public.update_creator_analytics();