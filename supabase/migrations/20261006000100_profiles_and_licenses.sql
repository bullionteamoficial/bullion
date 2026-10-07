-- BULLION account profiles and license entitlements.
-- Review and run manually in the Supabase SQL Editor.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.licenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'expired', 'revoked')),
  plan text not null default 'standard' check (plan in ('standard', 'pro', 'enterprise')),
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint licenses_expiry_after_start check (expires_at is null or expires_at > starts_at)
);

create index if not exists licenses_user_id_idx on public.licenses(user_id);
create index if not exists licenses_active_lookup_idx on public.licenses(user_id, status, expires_at);
create unique index if not exists licenses_one_active_per_user_idx on public.licenses(user_id) where status = 'active';

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists licenses_set_updated_at on public.licenses;
create trigger licenses_set_updated_at
before update on public.licenses
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.licenses enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
for select to authenticated using (auth.uid() = id);

drop policy if exists licenses_select_own on public.licenses;
create policy licenses_select_own on public.licenses
for select to authenticated using (auth.uid() = user_id);

revoke all on public.profiles from anon;
revoke all on public.licenses from anon;
grant select on public.profiles to authenticated;
grant select on public.licenses to authenticated;
