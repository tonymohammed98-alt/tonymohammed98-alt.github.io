-- Golden Bag store database (Supabase / Postgres).
-- Applied 2026-12-15 to project golden-bag as migration "golden_bag_schema".
-- Built by MT Bokra by Mohamed Tony.
create schema if not exists private;

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function private.is_admin() from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;

create table public.store_data (
  id int primary key check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.orders (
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
create index orders_date_idx on public.orders (date desc);

alter table public.admins     enable row level security;
alter table public.store_data enable row level security;
alter table public.orders     enable row level security;

-- catalog: everyone reads, only admins write
create policy "catalog read"   on public.store_data for select to anon, authenticated using (true);
create policy "catalog insert" on public.store_data for insert to authenticated with check ((select private.is_admin()));
create policy "catalog update" on public.store_data for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "catalog delete" on public.store_data for delete to authenticated using ((select private.is_admin()));

-- orders: visitors can only add a new order; admins do everything
create policy "orders insert visitor" on public.orders for insert to anon with check (status = 'جديد');
create policy "orders admin select" on public.orders for select to authenticated using ((select private.is_admin()));
create policy "orders admin insert" on public.orders for insert to authenticated with check ((select private.is_admin()));
create policy "orders admin update" on public.orders for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "orders admin delete" on public.orders for delete to authenticated using ((select private.is_admin()));

-- admins: a signed-in admin can see their own row; nobody edits it from the website
create policy "admins read own" on public.admins for select to authenticated using (user_id = (select auth.uid()));

-- table grants: visitors read the catalog and add orders only
revoke all on public.orders, public.store_data, public.admins from anon;
grant select on public.store_data to anon;
grant insert on public.orders to anon;

-- seed: insert into public.store_data (id, data) values (1, <window.GB_DEFAULT from data.js as JSON>);
