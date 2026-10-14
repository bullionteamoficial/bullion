-- This migration intentionally preserves licenses_one_active_per_user_idx.
-- The repository defines it as UNIQUE (user_id) WHERE status = 'active', which
-- provides database-level protection even when a writer does not use these RPCs.
-- All three RPCs also take the same transaction-scoped advisory lock, keyed by
-- user_id, before locking or changing license rows. Direct writes by a table
-- owner, service role, another SECURITY DEFINER function, or a future privileged
-- backend can bypass the advisory-lock protocol; the unique index remains the
-- final guard against duplicate rows whose stored status is 'active'.

create table if not exists public.admin_license_audit (
  id bigint generated always as identity primary key,
  admin_user_id uuid not null,
  client_user_id uuid not null,
  license_id uuid not null,
  operation text not null check (operation in ('activate', 'expire', 'renew', 'revoke')),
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
revoke insert, update, delete, truncate, references, trigger on public.licenses from authenticated;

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
  v_previous public.licenses;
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

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user_id::text, 0));

  -- The partial unique index permits at most one stored active row. Lock that row
  -- after the per-user advisory lock so an elapsed row can be normalized atomically.
  select l.* into v_previous
  from public.licenses l
  where l.user_id = p_user_id
    and l.status = 'active'
  for update;

  if found then
    if v_previous.expires_at is null
      or v_previous.starts_at > pg_catalog.now()
      or v_previous.expires_at > pg_catalog.now()
    then
      raise exception 'user already has an active license row; renew it instead' using errcode = '23505';
    end if;

    -- 'expired' is allowed by the real licenses_status_check constraint. Preserve
    -- the historical row and free the unique active slot before inserting the new one.
    update public.licenses
    set status = 'expired'
    where id = v_previous.id
    returning * into v_license;

    insert into public.admin_license_audit (
      admin_user_id, client_user_id, license_id, operation, previous_values, new_values
    ) values (
      v_admin_id,
      p_user_id,
      v_license.id,
      'expire',
      pg_catalog.to_jsonb(v_previous),
      pg_catalog.to_jsonb(v_license)
    );
  end if;

  insert into public.licenses (user_id, status, starts_at, expires_at)
  values (
    p_user_id,
    'active',
    pg_catalog.now(),
    pg_catalog.now() + pg_catalog.make_interval(days => p_duration_days)
  )
  returning * into v_license;

  insert into public.admin_license_audit (
    admin_user_id, client_user_id, license_id, operation, previous_values, new_values
  ) values (
    v_admin_id, p_user_id, v_license.id, 'activate', null, pg_catalog.to_jsonb(v_license)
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
  v_user_id uuid;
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

  select l.user_id into v_user_id
  from public.licenses l
  where l.id = p_license_id;

  if not found then
    raise exception 'license not found' using errcode = 'P0002';
  end if;

  -- Every operation locks user first, then the license row, avoiding inversion.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user_id::text, 0));

  select l.* into v_previous
  from public.licenses l
  where l.id = p_license_id
    and l.user_id = v_user_id
  for update;

  if not found then
    raise exception 'license not found' using errcode = 'P0002';
  end if;

  -- These are the only renewable states in the repository constraint.
  -- getActiveLicense() recognizes effective access only when status='active',
  -- starts_at <= now(), and expires_at is null or in the future.
  if v_previous.status not in ('active', 'expired') then
    raise exception 'only active or expired licenses can be renewed' using errcode = '22023';
  end if;

  if v_previous.expires_at is null then
    raise exception 'licenses without expiration do not require renewal' using errcode = '22023';
  end if;

  if exists (
    select 1
    from public.licenses l
    where l.user_id = v_previous.user_id
      and l.id <> v_previous.id
      and l.status = 'active'
  ) then
    raise exception 'user has another active license row' using errcode = '23505';
  end if;

  v_base := greatest(v_previous.expires_at, pg_catalog.now());

  update public.licenses
  set status = 'active',
      starts_at = least(v_previous.starts_at, pg_catalog.now()),
      expires_at = v_base + pg_catalog.make_interval(days => p_duration_days)
  where id = p_license_id
  returning * into v_license;

  insert into public.admin_license_audit (
    admin_user_id, client_user_id, license_id, operation, previous_values, new_values
  ) values (
    v_admin_id,
    v_license.user_id,
    v_license.id,
    'renew',
    pg_catalog.to_jsonb(v_previous),
    pg_catalog.to_jsonb(v_license)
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
  v_user_id uuid;
  v_previous public.licenses;
  v_license public.licenses;
begin
  if v_admin_id is null or not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  if p_license_id is null then
    raise exception 'invalid license' using errcode = '22023';
  end if;

  select l.user_id into v_user_id
  from public.licenses l
  where l.id = p_license_id;

  if not found then
    raise exception 'license not found' using errcode = 'P0002';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user_id::text, 0));

  select l.* into v_previous
  from public.licenses l
  where l.id = p_license_id
    and l.user_id = v_user_id
  for update;

  if not found then
    raise exception 'license not found' using errcode = 'P0002';
  end if;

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
    pg_catalog.to_jsonb(v_previous),
    pg_catalog.to_jsonb(v_license)
  );

  return query
  select v_license, count(*)::bigint
  from public.licenses l
  where l.user_id = v_license.user_id
    and l.id <> v_license.id
    and l.status = 'active'
    and l.starts_at <= pg_catalog.now()
    and (l.expires_at is null or l.expires_at > pg_catalog.now());
end;
$$;

alter function public.admin_activate_license(uuid, integer) owner to postgres;
alter function public.admin_renew_license(uuid, integer) owner to postgres;
alter function public.admin_revoke_license(uuid) owner to postgres;

revoke all on function public.admin_activate_license(uuid, integer) from public;
revoke all on function public.admin_activate_license(uuid, integer) from anon;
revoke all on function public.admin_activate_license(uuid, integer) from authenticated;
grant execute on function public.admin_activate_license(uuid, integer) to authenticated;

revoke all on function public.admin_renew_license(uuid, integer) from public;
revoke all on function public.admin_renew_license(uuid, integer) from anon;
revoke all on function public.admin_renew_license(uuid, integer) from authenticated;
grant execute on function public.admin_renew_license(uuid, integer) to authenticated;

revoke all on function public.admin_revoke_license(uuid) from public;
revoke all on function public.admin_revoke_license(uuid) from anon;
revoke all on function public.admin_revoke_license(uuid) from authenticated;
grant execute on function public.admin_revoke_license(uuid) to authenticated;
