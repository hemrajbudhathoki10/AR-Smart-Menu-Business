-- =============================================================================
-- MenuAR — 001_initial_schema.sql
-- Run this once in the Supabase SQL Editor.
-- Creates the core schema and Row Level Security policies for the MVP.
--
-- Security model:
--   * Restaurant owners (authenticated) have full access ONLY to rows that
--     belong to a restaurant they own (auth.uid() = restaurants.owner_id).
--   * Diners (anonymous / public) get READ access to restaurants, categories,
--     and AVAILABLE menu items, plus INSERT access to scans — nothing else.
--   * Public /m/ diner pages must work with zero authentication, so the public
--     SELECT policies below are intentionally permissive for reads only.
-- =============================================================================

-- Needed for gen_random_uuid()
create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------

create table if not exists public.restaurants (
  id                     uuid primary key default gen_random_uuid(),
  owner_id               uuid not null references auth.users (id) on delete cascade,
  business_name          text not null,
  slug                   text not null unique,
  suburb                 text,
  phone                  text,
  logo_url               text,
  trial_ends_at          timestamptz,
  stripe_customer_id     text,
  stripe_subscription_id text,
  subscription_status    text not null default 'trial',
  created_at             timestamptz not null default now()
);

create table if not exists public.categories (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  name          text not null,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now()
);

create table if not exists public.menu_items (
  id             uuid primary key default gen_random_uuid(),
  restaurant_id  uuid not null references public.restaurants (id) on delete cascade,
  category_id    uuid references public.categories (id) on delete set null,
  name           text not null,
  description    text,
  price_aud      numeric(10, 2),
  photo_url      text,
  glb_model_url  text,
  usdz_model_url text,
  ar_enabled     boolean not null default false,
  dietary_tags   text[] not null default '{}',
  is_available   boolean not null default true,
  sort_order     int not null default 0,
  created_at     timestamptz not null default now()
);

create table if not exists public.tables (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  label         text not null,
  code          text not null unique,
  created_at    timestamptz not null default now()
);

create table if not exists public.scans (
  id            uuid primary key default gen_random_uuid(),
  table_id      uuid references public.tables (id) on delete set null,
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  scanned_at    timestamptz not null default now(),
  user_agent    text,
  created_at    timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Indexes (lookup paths used by the app)
-- -----------------------------------------------------------------------------

create index if not exists idx_restaurants_owner_id      on public.restaurants (owner_id);
create index if not exists idx_restaurants_slug          on public.restaurants (slug);
create index if not exists idx_categories_restaurant_id  on public.categories (restaurant_id);
create index if not exists idx_menu_items_restaurant_id  on public.menu_items (restaurant_id);
create index if not exists idx_menu_items_category_id    on public.menu_items (category_id);
create index if not exists idx_tables_restaurant_id      on public.tables (restaurant_id);
create index if not exists idx_tables_code               on public.tables (code);
create index if not exists idx_scans_restaurant_id       on public.scans (restaurant_id);
create index if not exists idx_scans_table_id            on public.scans (table_id);

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------

alter table public.restaurants enable row level security;
alter table public.categories  enable row level security;
alter table public.menu_items  enable row level security;
alter table public.tables      enable row level security;
alter table public.scans       enable row level security;

-- Helper: is the current user the owner of the given restaurant?
create or replace function public.owns_restaurant(rid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.restaurants r
    where r.id = rid and r.owner_id = auth.uid()
  );
$$;

-- restaurants ----------------------------------------------------------------
drop policy if exists owner_restaurants on public.restaurants;
create policy owner_restaurants on public.restaurants
  for all
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists public_read_restaurants on public.restaurants;
create policy public_read_restaurants on public.restaurants
  for select
  to anon, authenticated
  using (true);

-- categories -----------------------------------------------------------------
drop policy if exists owner_categories on public.categories;
create policy owner_categories on public.categories
  for all
  to authenticated
  using (public.owns_restaurant(restaurant_id))
  with check (public.owns_restaurant(restaurant_id));

drop policy if exists public_read_categories on public.categories;
create policy public_read_categories on public.categories
  for select
  to anon, authenticated
  using (true);

-- menu_items -----------------------------------------------------------------
drop policy if exists owner_menu_items on public.menu_items;
create policy owner_menu_items on public.menu_items
  for all
  to authenticated
  using (public.owns_restaurant(restaurant_id))
  with check (public.owns_restaurant(restaurant_id));

-- Public can read ONLY available items (drives the /m/ diner menu).
drop policy if exists public_read_menu_items on public.menu_items;
create policy public_read_menu_items on public.menu_items
  for select
  to anon, authenticated
  using (is_available = true);

-- tables ---------------------------------------------------------------------
drop policy if exists owner_tables on public.tables;
create policy owner_tables on public.tables
  for all
  to authenticated
  using (public.owns_restaurant(restaurant_id))
  with check (public.owns_restaurant(restaurant_id));

-- Public read needed so /m/[slug]/[code] can resolve a table by its code.
drop policy if exists public_read_tables on public.tables;
create policy public_read_tables on public.tables
  for select
  to anon, authenticated
  using (true);

-- scans ----------------------------------------------------------------------
-- Anonymous diners must be able to log a scan on page load.
drop policy if exists public_insert_scans on public.scans;
create policy public_insert_scans on public.scans
  for insert
  to anon, authenticated
  with check (true);

-- Owners can read their own restaurant's scan history (dashboard analytics).
drop policy if exists owner_read_scans on public.scans;
create policy owner_read_scans on public.scans
  for select
  to authenticated
  using (public.owns_restaurant(restaurant_id));
