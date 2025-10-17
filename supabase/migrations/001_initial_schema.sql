-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create custom types
create type user_role as enum ('creator', 'subscriber');
create type content_type as enum ('text', 'video', 'image', 'pdf');
create type subscription_tier as enum ('free', 'basic', 'premium');
create type subscription_status as enum ('active', 'canceled', 'past_due', 'unpaid');

-- Create users table (extends Supabase auth.users)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  role user_role default 'subscriber',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create creator_profiles table
create table public.creator_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade not null,
  display_name text not null,
  bio text,
  slug text unique not null,
  avatar_url text,
  banner_url text,
  stripe_account_id text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create posts table
create table public.posts (
  id uuid primary key default uuid_generate_v4(),
  creator_id uuid references public.creator_profiles(id) on delete cascade not null,
  title text not null,
  description text,
  content_url text,
  content_type content_type not null,
  is_public boolean default false,
  min_tier_required subscription_tier default 'basic',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create subscriptions table
create table public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  subscriber_id uuid references public.users(id) on delete cascade not null,
  creator_id uuid references public.creator_profiles(id) on delete cascade not null,
  stripe_customer_id text not null,
  stripe_subscription_id text unique not null,
  status subscription_status default 'active',
  plan_type subscription_tier not null,
  current_period_start timestamp with time zone not null,
  current_period_end timestamp with time zone not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  unique(subscriber_id, creator_id)
);

-- Create analytics table
create table public.analytics (
  id uuid primary key default uuid_generate_v4(),
  creator_id uuid references public.creator_profiles(id) on delete cascade not null,
  date date not null,
  views integer default 0,
  unique_visitors integer default 0,
  new_subscribers integer default 0,
  canceled_subscriptions integer default 0,
  revenue decimal(10,2) default 0,
  created_at timestamp with time zone default now(),
  unique(creator_id, date)
);

-- Create indexes for better performance
create index idx_creator_profiles_user_id on public.creator_profiles(user_id);
create index idx_creator_profiles_slug on public.creator_profiles(slug);
create index idx_posts_creator_id on public.posts(creator_id);
create index idx_posts_created_at on public.posts(created_at desc);
create index idx_subscriptions_subscriber_id on public.subscriptions(subscriber_id);
create index idx_subscriptions_creator_id on public.subscriptions(creator_id);
create index idx_subscriptions_status on public.subscriptions(status);
create index idx_analytics_creator_id_date on public.analytics(creator_id, date desc);

-- Enable Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.creator_profiles enable row level security;
alter table public.posts enable row level security;
alter table public.subscriptions enable row level security;
alter table public.analytics enable row level security;

-- RLS Policies

-- Users policies
create policy "Users can view their own profile"
  on public.users for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.users for update
  using (auth.uid() = id);

-- Creator profiles policies
create policy "Anyone can view creator profiles"
  on public.creator_profiles for select
  using (true);

create policy "Creators can insert their own profile"
  on public.creator_profiles for insert
  with check (auth.uid() = user_id);

create policy "Creators can update their own profile"
  on public.creator_profiles for update
  using (auth.uid() = user_id);

-- Posts policies
create policy "Anyone can view public posts"
  on public.posts for select
  using (is_public = true);

create policy "Subscribers can view posts based on their tier"
  on public.posts for select
  using (
    exists (
      select 1 from public.subscriptions s
      join public.creator_profiles cp on cp.id = s.creator_id
      where s.subscriber_id = auth.uid()
        and cp.id = posts.creator_id
        and s.status = 'active'
        and (
          (s.plan_type = 'basic' and posts.min_tier_required in ('free', 'basic'))
          or (s.plan_type = 'premium')
        )
    )
  );

create policy "Creators can manage their own posts"
  on public.posts for all
  using (
    exists (
      select 1 from public.creator_profiles cp
      where cp.id = posts.creator_id
        and cp.user_id = auth.uid()
    )
  );

-- Subscriptions policies
create policy "Users can view their own subscriptions"
  on public.subscriptions for select
  using (subscriber_id = auth.uid());

create policy "Creators can view their subscribers"
  on public.subscriptions for select
  using (
    exists (
      select 1 from public.creator_profiles cp
      where cp.id = subscriptions.creator_id
        and cp.user_id = auth.uid()
    )
  );

-- Analytics policies
create policy "Creators can view their own analytics"
  on public.analytics for select
  using (
    exists (
      select 1 from public.creator_profiles cp
      where cp.id = analytics.creator_id
        and cp.user_id = auth.uid()
    )
  );

-- Functions and Triggers

-- Function to automatically create user record on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user creation
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Function to update updated_at timestamp
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Create triggers for updated_at
create trigger update_users_updated_at before update on public.users
  for each row execute procedure public.update_updated_at_column();

create trigger update_creator_profiles_updated_at before update on public.creator_profiles
  for each row execute procedure public.update_updated_at_column();

create trigger update_posts_updated_at before update on public.posts
  for each row execute procedure public.update_updated_at_column();

create trigger update_subscriptions_updated_at before update on public.subscriptions
  for each row execute procedure public.update_updated_at_column();