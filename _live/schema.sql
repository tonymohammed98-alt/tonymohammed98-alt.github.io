-- MT Bokra: shops content + owner editing
create table if not exists public.shops (
  slug text primary key,
  owner_email text,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);
alter table public.shops enable row level security;
grant usage on schema public to anon, authenticated;
revoke select on public.shops from anon, authenticated;
grant select (slug, data, updated_at) on public.shops to anon, authenticated;
drop policy if exists "public read" on public.shops;
create policy "public read" on public.shops for select using (true);
create or replace function public.is_owner(s text) returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.shops where slug = s and lower(owner_email) = lower(auth.jwt() ->> 'email'));
$$;
revoke execute on function public.is_owner(text) from public, anon;
grant execute on function public.is_owner(text) to authenticated;

drop policy if exists "owner update" on public.shops;
create policy "owner update" on public.shops for update to authenticated
  using (public.is_owner(slug)) with check (public.is_owner(slug));
revoke update on public.shops from anon, authenticated;
grant update (data, updated_at) on public.shops to authenticated;

insert into storage.buckets (id, name, public) values ('shop-photos', 'shop-photos', true)
  on conflict (id) do nothing;
drop policy if exists "owner upload" on storage.objects;
create policy "owner upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'shop-photos' and public.is_owner((storage.foldername(name))[1]));

