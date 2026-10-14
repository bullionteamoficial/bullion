-- Concurrency is enforced by transaction-scoped advisory locks in the RPCs.
-- This legacy index treats elapsed rows with status='active' as current and would
-- prevent a new activation without rewriting license history.
drop index if exists public.licenses_one_active_per_user_idx;

create table if not exists public.admin_license_audit (
  id bigint generated always as identity primary key,
  admin_user_id uuid not null,
  client_user_id uuid not null,
  license_id uuid not null,
  operation text not null check (operation in ('activate', 'renew', 'revoke')),
  occurred_at timestamptz not null default now(),
  previous_values jsonb,
  new_values jsonb not null
);

create index if not exists admin_license_audit_client_idx
  on public.admin_license_audit (client_user_id, occurred_at desc);

create index if not exists admin_license_audit_license_idx
  on public.admin_license_audit (license_id, occurred_at desc);

alter table public.admin_license_audit enable row level security;
revoke all privileges on table public.admin_license_audit from public;
revoke all privileges on table public.admin_license_audit from anon;
revoke all privileges on table public.admin_license_audit from authenticated;

create or replace function public.admin_activate_license(
  p_user_id uuid,
  p_duration_days integer default 30
)
returns public.licenses
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := auth.uid();
  v_license public.licenses;
begin
  if v_admin_id is null or not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  if p_user_id is null or not exists (select 1 from auth.users where id = p_user_id) then
    raise exception 'invalid user' using errcode = '22023';
  end if;

  if p_duration_days is null or p_duration_days < 1 or p_duration_days > 3650 then
    raise exception 'duration must be between 1 and 3650 days' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));

  if exists (
    select 1
    from public.licenses l
    where l.user_id = p_user_id
      and l.status = 'active'
      and l.starts_at <= now()
      and (l.expires_at is null or l.expires_at > now())
  ) then
    raise exception 'user already has an active license' using errcode = '23505';
  end if;

  insert into public.licenses (user_id, status, starts_at, expires_at)
  values (p_user_id, 'active', now(), now() + make_interval(days => p_duration_days))
  returning * into v_license;

  insert into public.admin_license_audit (
    admin_user_id, client_user_id, license_id, operation, previous_values, new_values
  ) values (
    v_admin_id,
    p_user_id,
    v_license.id,
    'activate',
    null,
    to_jsonb(v_license)
  );

  return v_license;
end;
$$;

create or replace function public.admin_renew_license(
  p_license_id uuid,
  p_duration_days integer default 30
)
returns public.licenses
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := auth.uid();
  v_previous public.licenses;
  v_license public.licenses;
  v_base timestamptz;
begin
  if v_admin_id is null or not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  if p_license_id is null then
    raise exception 'invalid license' using errcode = '22023';
  end if;

  if p_duration_days is null or p_duration_days < 1 or p_duration_days > 3650 then
    raise exception 'duration must be between 1 and 3650 days' using errcode = '22023';
  end if;

  select l.* into v_previous
  from public.licenses l
  where l.id = p_license_id
  for update;

  if not found then
    raise exception 'license not found' using errcode = 'P0002';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_previous.user_id::text, 0));

  if v_previous.status = 'revoked' then
    raise exception 'revoked licenses cannot be renewed' using errcode = '22023';
  end if;

  if v_previous.expires_at is null then
    raise exception 'licenses without expiration do not require renewal' using errcode = '22023';
  end if;

  v_base := greatest(v_previous.expires_at, now());

  if exists (
    select 1
    from public.licenses l
    where l.user_id = v_previous.user_id
      and l.id <> v_previous.id
      and l.status = 'active'
      and l.starts_at <= now()
      and (l.expires_at is null or l.expires_at > now())
  ) then
    raise exception 'user has another active license' using errcode = '23505';
  end if;

  update public.licenses
  set status = 'active',
      starts_at = least(v_previous.starts_at, now()),
      expires_at = v_base + make_interval(days => p_duration_days)
  where id = p_license_id
  returning * into v_license;

  insert into public.admin_license_audit (
    admin_user_id, client_user_id, license_id, operation, previous_values, new_values
  ) values (
    v_admin_id,
    v_license.user_id,
    v_license.id,
    'renew',
    to_jsonb(v_previous),
    to_jsonb(v_license)
  );

  return v_license;
end;
$$;

create or replace function public.admin_revoke_license(p_license_id uuid)
returns table (
  license public.licenses,
  remaining_active_licenses bigint
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := auth.uid();
  v_previous public.licenses;
  v_license public.licenses;
begin
  if v_admin_id is null or not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  if p_license_id is null then
    raise exception 'invalid license' using errcode = '22023';
  end if;

  select l.* into v_previous
  from public.licenses l
  where l.id = p_license_id
  for update;

  if not found then
    raise exception 'license not found' using errcode = 'P0002';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_previous.user_id::text, 0));

  if v_previous.status = 'revoked' then
    raise exception 'license is already revoked' using errcode = '22023';
  end if;

  update public.licenses
  set status = 'revoked'
  where id = p_license_id
  returning * into v_license;

  insert into public.admin_license_audit (
    admin_user_id, client_user_id, license_id, operation, previous_values, new_values
  ) values (
    v_admin_id,
    v_license.user_id,
    v_license.id,
    'revoke',
    to_jsonb(v_previous),
    to_jsonb(v_license)
  );

  return query
  select
    v_license,
    count(*)::bigint
  from public.licenses l
  where l.user_id = v_license.user_id
    and l.id <> v_license.id
    and l.status = 'active'
    and l.starts_at <= now()
    and (l.expires_at is null or l.expires_at > now());
end;
$$;

revoke all on function public.admin_activate_license(uuid, integer) from public;
revoke all on function public.admin_activate_license(uuid, integer) from anon;
grant execute on function public.admin_activate_license(uuid, integer) to authenticated;

revoke all on function public.admin_renew_license(uuid, integer) from public;
revoke all on function public.admin_renew_license(uuid, integer) from anon;
grant execute on function public.admin_renew_license(uuid, integer) to authenticated;

revoke all on function public.admin_revoke_license(uuid) from public;
revoke all on function public.admin_revoke_license(uuid) from anon;
grant execute on function public.admin_revoke_license(uuid) to authenticated;
