-- Golden Bag store database (Supabase / Postgres).
-- Run once in Supabase > SQL Editor. Built by MT Bokra by Mohamed Tony.

-- Who may edit the store: add the shop's admin users here after creating them in Authentication.
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- The whole catalog (products, offers, bundles, announcements, settings) in one row.
create table if not exists public.store_data (
  id int primary key check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Orders from the website, WhatsApp, Instagram or the shop.
create table if not exists public.orders (
  id text primary key check (char_length(id) between 3 and 20),
  date timestamptz not null default now(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (char_length(phone) between 8 and 20),
  area text check (char_length(area) <= 120),
  addr text check (char_length(addr) <= 300),
  pay text check (char_length(pay) <= 60),
  note text check (char_length(note) <= 500),
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 30),
  total numeric not null default 0 check (total >= 0),
  status text not null default 'جديد' check (char_length(status) <= 30),
  source text check (char_length(source) <= 30)
);
create index if not exists orders_date_idx on public.orders (date desc);

alter table public.admins     enable row level security;
alter table public.store_data enable row level security;
alter table public.orders     enable row level security;

-- Everyone can read the catalog; only admins can change it.
drop policy if exists "catalog read"  on public.store_data;
drop policy if exists "catalog write" on public.store_data;
create policy "catalog read"  on public.store_data for select using (true);
create policy "catalog write" on public.store_data for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Customers can place a new order but cannot read or change orders.
drop policy if exists "orders insert public" on public.orders;
drop policy if exists "orders admin"         on public.orders;
create policy "orders insert public" on public.orders for insert to anon, authenticated
  with check (status = 'جديد' or public.is_admin());
create policy "orders admin" on public.orders for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Admins can see the admins list; nobody can change it from the website.
drop policy if exists "admins read" on public.admins;
create policy "admins read" on public.admins for select to authenticated using (user_id = auth.uid());
