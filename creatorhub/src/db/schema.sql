-- Users are managed by Supabase Auth; this table stores app roles
create table if not exists public.users (
  id uuid primary key,
  email text not null unique,
  role text not null default 'subscriber',
  created_at timestamptz not null default now()
);

create table if not exists public.creator_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  bio text,
  slug text not null unique,
  avatar_url text,
  banner_url text
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.creator_profiles(id) on delete cascade,
  title text not null,
  content_url text not null,
  type text not null check (type in ('video','pdf','image')),
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  subscriber_id text not null,
  creator_id uuid not null references public.creator_profiles(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  status text not null check (status in ('active','canceled','past_due')) default 'active',
  plan_type text not null default 'default',
  created_at timestamptz not null default now()
);

create table if not exists public.analytics (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.creator_profiles(id) on delete cascade,
  views int not null default 0,
  subscribers_count int not null default 0,
  revenue numeric not null default 0,
  updated_at timestamptz not null default now()
);

-- Storage bucket suggestion
-- create storage bucket via dashboard: name = 'creator-content', public = true
