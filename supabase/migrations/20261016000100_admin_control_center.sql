-- BULLION Centro de Control administrativo.
--
-- Depends on:
--   20261006000100_profiles_and_licenses.sql   (profiles, licenses)
--   20261013000100_admin_roles.sql             (profiles.role, is_admin())
--   20261014000100_admin_license_overview.sql  (admin_license_overview/metrics)
--   20261015000100_admin_license_management.sql (admin_activate/renew/revoke_license, admin_license_audit)
--
-- Security model: every new table has RLS enabled and NO policy and NO privilege for
-- anon/authenticated. All reads and writes go through SECURITY DEFINER functions that
-- derive the caller from auth.uid(). Admin functions call require_admin_uid(), which
-- fails closed unless is_admin() is true. Clients can only create their own access
-- request and read their own access summary; they can never modify entitlements.

create table if not exists public.access_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  requested_networks text[] not null default '{}'
    check (requested_networks <@ array['BTC','ETH','SOL','LTC','DOGE','XMR']::text[]),
  requested_powers integer[] not null default '{}'
    check (requested_powers <@ array[2,4,8,12]::integer[]),
  message text check (message is null or char_length(message) <= 500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text check (admin_note is null or char_length(admin_note) <= 500),
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint access_requests_review_consistency check (
    (status = 'pending' and reviewed_at is null)
    or (status <> 'pending' and reviewed_at is not null)
  )
);

create unique index if not exists access_requests_one_pending_per_user_idx
  on public.access_requests (user_id) where status = 'pending';
create index if not exists access_requests_user_idx
  on public.access_requests (user_id, created_at desc);
create index if not exists access_requests_status_idx
  on public.access_requests (status, created_at desc);

create table if not exists public.client_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  networks text[] not null default '{}'
    check (networks <@ array['BTC','ETH','SOL','LTC','DOGE','XMR']::text[]),
  -- x1 is always included implicitly; this column only stores contracted extras.
  powers integer[] not null default '{}'
    check (powers <@ array[2,4,8,12]::integer[]),
  powers_expires_at timestamptz,
  hit_target_usd numeric(12, 2) not null default 1500
    check (hit_target_usd > 0 and hit_target_usd <= 10000000),
  hit_window_minutes integer not null default 1440
    check (hit_window_minutes between 1 and 525600),
  withdrawals_enabled boolean not null default false,
  withdrawals_note text check (withdrawals_note is null or char_length(withdrawals_note) <= 300),
  show_history boolean not null default true,
  allow_export boolean not null default true,
  show_terminal boolean not null default true,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists client_entitlements_set_updated_at on public.client_entitlements;
create trigger client_entitlements_set_updated_at
before update on public.client_entitlements
for each row execute function public.set_updated_at();

create table if not exists public.admin_config_audit (
  id bigint generated always as identity primary key,
  actor_user_id uuid,
  client_user_id uuid not null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);

create index if not exists admin_config_audit_client_idx
  on public.admin_config_audit (client_user_id, occurred_at desc);
create index if not exists admin_config_audit_time_idx
  on public.admin_config_audit (occurred_at desc);

alter table public.access_requests enable row level security;
alter table public.client_entitlements enable row level security;
alter table public.admin_config_audit enable row level security;
revoke all privileges on table public.access_requests from public, anon, authenticated;
revoke all privileges on table public.client_entitlements from public, anon, authenticated;
revoke all privileges on table public.admin_config_audit from public, anon, authenticated;

-- Existing paid users keep the experience they have today: all networks, withdrawals on.
insert into public.client_entitlements (user_id, networks, withdrawals_enabled)
select distinct l.user_id, array['BTC','ETH','SOL','LTC','DOGE','XMR']::text[], true
from public.licenses l
where l.status = 'active'
  and l.starts_at <= now()
  and (l.expires_at is null or l.expires_at > now())
on conflict (user_id) do nothing;

-- ---------------------------------------------------------------------------
-- Internal helpers (not executable by API roles; callable only from definer functions)
-- ---------------------------------------------------------------------------

create or replace function public.require_admin_uid()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null or not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return v_uid;
end;
$$;

create or replace function public.normalize_networks(p_networks text[])
returns text[]
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_result text[];
begin
  select coalesce(array_agg(distinct n order by n), '{}'::text[])
  into v_result
  from unnest(coalesce(p_networks, '{}'::text[])) as n;

  if not (v_result <@ array['BTC','ETH','SOL','LTC','DOGE','XMR']::text[]) then
    raise exception 'invalid network' using errcode = '22023';
  end if;
  return v_result;
end;
$$;

create or replace function public.normalize_powers(p_powers integer[])
returns integer[]
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_result integer[];
begin
  -- x1 is implicit; it is accepted in input and dropped here.
  select coalesce(array_agg(distinct p order by p), '{}'::integer[])
  into v_result
  from unnest(coalesce(p_powers, '{}'::integer[])) as p
  where p <> 1;

  if not (v_result <@ array[2,4,8,12]::integer[]) then
    raise exception 'invalid power' using errcode = '22023';
  end if;
  return v_result;
end;
$$;

create or replace function public.client_access_state(p_user_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  with lic as (
    select l.status, l.expires_at, l.created_at
    from public.licenses l
    where l.user_id = p_user_id
    order by l.created_at desc
    limit 1
  ),
  req as (
    select r.status, coalesce(r.reviewed_at, r.created_at) as ts
    from public.access_requests r
    where r.user_id = p_user_id
    order by r.created_at desc
    limit 1
  )
  select case
    when exists (
      select 1 from public.licenses l
      where l.user_id = p_user_id
        and l.status = 'active'
        and l.starts_at <= now()
        and (l.expires_at is null or l.expires_at > now())
    ) then 'active'
    when (select status from req) = 'pending' then 'pending'
    when exists (select 1 from lic)
      and (not exists (select 1 from req) or (select ts from req) <= (select created_at from lic))
      then case
        when (select status from lic) = 'revoked' then 'revoked'
        when (select status from lic) = 'active' and (select expires_at from lic) > now() then 'approved'
        else 'expired'
      end
    when (select status from req) = 'approved' then 'approved'
    when (select status from req) = 'rejected' then 'rejected'
    else 'none'
  end;
$$;

revoke all on function public.require_admin_uid() from public, anon, authenticated;
revoke all on function public.normalize_networks(text[]) from public, anon, authenticated;
revoke all on function public.normalize_powers(integer[]) from public, anon, authenticated;
revoke all on function public.client_access_state(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Admin reads
-- ---------------------------------------------------------------------------

create or replace function public.admin_client_summary(p_user_ids uuid[])
returns table (
  user_id uuid,
  access_state text,
  networks text[],
  powers integer[],
  request_status text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin_uid();

  return query
  select
    u.id,
    public.client_access_state(u.id),
    coalesce(e.networks, '{}'::text[]),
    case when e.powers_expires_at is null or e.powers_expires_at > now()
      then coalesce(e.powers, '{}'::integer[]) else '{}'::integer[] end,
    (select r.status from public.access_requests r where r.user_id = u.id order by r.created_at desc limit 1)
  from auth.users u
  left join public.client_entitlements e on e.user_id = u.id
  where u.id = any ((coalesce(p_user_ids, '{}'::uuid[]))[1:100]);
end;
$$;

create or replace function public.admin_get_client(p_user_id uuid)
returns table (
  user_id uuid,
  email text,
  registered_at timestamptz,
  last_sign_in_at timestamptz,
  role text,
  access_state text,
  networks text[],
  powers integer[],
  powers_expires_at timestamptz,
  hit_target_usd numeric,
  hit_window_minutes integer,
  withdrawals_enabled boolean,
  withdrawals_note text,
  show_history boolean,
  allow_export boolean,
  show_terminal boolean,
  has_entitlements boolean,
  entitlements_updated_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin_uid();

  return query
  select
    u.id,
    u.email::text,
    u.created_at,
    u.last_sign_in_at,
    coalesce(p.role, 'user'),
    public.client_access_state(u.id),
    coalesce(e.networks, '{}'::text[]),
    coalesce(e.powers, '{}'::integer[]),
    e.powers_expires_at,
    coalesce(e.hit_target_usd, 1500::numeric),
    coalesce(e.hit_window_minutes, 1440),
    coalesce(e.withdrawals_enabled, false),
    e.withdrawals_note,
    coalesce(e.show_history, true),
    coalesce(e.allow_export, true),
    coalesce(e.show_terminal, true),
    e.user_id is not null,
    e.updated_at
  from auth.users u
  left join public.profiles p on p.id = u.id
  left join public.client_entitlements e on e.user_id = u.id
  where u.id = p_user_id;
end;
$$;

create or replace function public.admin_client_licenses(p_user_id uuid)
returns setof public.licenses
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin_uid();

  return query
  select l.*
  from public.licenses l
  where l.user_id = p_user_id
  order by l.created_at desc;
end;
$$;

create or replace function public.admin_client_requests(p_user_id uuid)
returns setof public.access_requests
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin_uid();

  return query
  select r.*
  from public.access_requests r
  where r.user_id = p_user_id
  order by r.created_at desc
  limit 20;
end;
$$;

create or replace function public.admin_list_requests(
  p_status text default 'pending',
  p_page integer default 1,
  p_page_size integer default 25
)
returns table (
  id uuid,
  user_id uuid,
  email text,
  requested_networks text[],
  requested_powers integer[],
  message text,
  status text,
  admin_note text,
  created_at timestamptz,
  reviewed_at timestamptz,
  access_state text,
  total_filtered bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_status text := case lower(trim(coalesce(p_status, 'pending')))
    when 'pending' then 'pending'
    when 'approved' then 'approved'
    when 'rejected' then 'rejected'
    else 'all'
  end;
  v_size integer := least(greatest(coalesce(p_page_size, 25), 1), 100);
  v_page integer := least(greatest(coalesce(p_page, 1), 1), 100000);
begin
  perform public.require_admin_uid();

  return query
  with filtered as (
    select r.*
    from public.access_requests r
    where v_status = 'all' or r.status = v_status
  ),
  counted as (
    select f.*, count(*) over ()::bigint as total_filtered from filtered f
  )
  select
    c.id, c.user_id, u.email::text, c.requested_networks, c.requested_powers,
    c.message, c.status, c.admin_note, c.created_at, c.reviewed_at,
    public.client_access_state(c.user_id), c.total_filtered
  from counted c
  join auth.users u on u.id = c.user_id
  order by (c.status = 'pending') desc, c.created_at desc
  offset (v_page - 1) * v_size
  limit v_size;
end;
$$;

create or replace function public.admin_upcoming_expirations(
  p_scope text default 'upcoming',
  p_days integer default 30
)
returns table (
  user_id uuid,
  email text,
  license_id uuid,
  expires_at timestamptz,
  days_left integer,
  scope text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_scope text := case when lower(trim(coalesce(p_scope, 'upcoming'))) = 'lapsed' then 'lapsed' else 'upcoming' end;
  v_days integer := least(greatest(coalesce(p_days, 30), 1), 365);
begin
  perform public.require_admin_uid();

  if v_scope = 'upcoming' then
    return query
    select l.user_id, u.email::text, l.id, l.expires_at,
      ceil(extract(epoch from (l.expires_at - now())) / 86400)::integer,
      'upcoming'::text
    from public.licenses l
    join auth.users u on u.id = l.user_id
    where l.status = 'active'
      and l.starts_at <= now()
      and l.expires_at is not null
      and l.expires_at > now()
      and l.expires_at <= now() + make_interval(days => v_days)
    order by l.expires_at asc
    limit 200;
  else
    return query
    select distinct on (l.user_id) l.user_id, u.email::text, l.id, l.expires_at,
      -ceil(extract(epoch from (now() - l.expires_at)) / 86400)::integer,
      'lapsed'::text
    from public.licenses l
    join auth.users u on u.id = l.user_id
    where l.status in ('active', 'expired')
      and l.expires_at is not null
      and l.expires_at <= now()
      and not exists (
        select 1 from public.licenses a
        where a.user_id = l.user_id
          and a.status = 'active'
          and a.starts_at <= now()
          and (a.expires_at is null or a.expires_at > now())
      )
    order by l.user_id, l.expires_at desc;
  end if;
end;
$$;

create or replace function public.admin_control_metrics()
returns table (
  pending_requests bigint,
  expiring_7d bigint,
  expiring_30d bigint,
  clients_without_license bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin_uid();

  return query
  select
    (select count(*) from public.access_requests r where r.status = 'pending')::bigint,
    (select count(*) from public.licenses l
      where l.status = 'active' and l.starts_at <= now() and l.expires_at > now()
        and l.expires_at <= now() + interval '7 days')::bigint,
    (select count(*) from public.licenses l
      where l.status = 'active' and l.starts_at <= now() and l.expires_at > now()
        and l.expires_at <= now() + interval '30 days')::bigint,
    (select count(*) from auth.users u
      where not exists (select 1 from public.licenses l where l.user_id = u.id))::bigint;
end;
$$;

create or replace function public.admin_client_history(
  p_user_id uuid default null,
  p_limit integer default 50
)
returns table (
  occurred_at timestamptz,
  source text,
  action text,
  client_user_id uuid,
  client_email text,
  actor_email text,
  details jsonb
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_limit integer := least(greatest(coalesce(p_limit, 50), 1), 200);
begin
  perform public.require_admin_uid();

  return query
  with events as (
    select a.occurred_at, 'license'::text as source, a.operation as action,
      a.client_user_id, a.admin_user_id as actor_id,
      jsonb_strip_nulls(jsonb_build_object(
        'license_id', a.license_id,
        'status', a.new_values ->> 'status',
        'starts_at', a.new_values ->> 'starts_at',
        'expires_at', a.new_values ->> 'expires_at',
        'previous_status', a.previous_values ->> 'status',
        'previous_expires_at', a.previous_values ->> 'expires_at'
      )) as details
    from public.admin_license_audit a
    where p_user_id is null or a.client_user_id = p_user_id
    union all
    select c.occurred_at, 'config'::text, c.action, c.client_user_id, c.actor_user_id, c.details
    from public.admin_config_audit c
    where p_user_id is null or c.client_user_id = p_user_id
  )
  select e.occurred_at, e.source, e.action, e.client_user_id,
    cu.email::text, au.email::text, e.details
  from events e
  left join auth.users cu on cu.id = e.client_user_id
  left join auth.users au on au.id = e.actor_id
  order by e.occurred_at desc
  limit v_limit;
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin writes (each one writes to the audit log in the same transaction)
-- ---------------------------------------------------------------------------

create or replace function public.admin_set_client_networks(p_user_id uuid, p_networks text[])
returns public.client_entitlements
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.require_admin_uid();
  v_networks text[] := public.normalize_networks(p_networks);
  v_previous text[];
  v_row public.client_entitlements;
begin
  if p_user_id is null or not exists (select 1 from auth.users where id = p_user_id) then
    raise exception 'invalid user' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('entitlements:' || p_user_id::text, 0));

  select e.networks into v_previous from public.client_entitlements e where e.user_id = p_user_id;

  insert into public.client_entitlements (user_id, networks, updated_by)
  values (p_user_id, v_networks, v_admin)
  on conflict (user_id) do update
    set networks = excluded.networks, updated_by = excluded.updated_by
  returning * into v_row;

  insert into public.admin_config_audit (actor_user_id, client_user_id, action, details)
  values (v_admin, p_user_id, 'networks_updated',
    jsonb_build_object('previous', to_jsonb(coalesce(v_previous, '{}'::text[])), 'networks', to_jsonb(v_networks)));

  return v_row;
end;
$$;

create or replace function public.admin_set_client_powers(
  p_user_id uuid,
  p_powers integer[],
  p_expires_at timestamptz default null
)
returns public.client_entitlements
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.require_admin_uid();
  v_powers integer[] := public.normalize_powers(p_powers);
  v_previous public.client_entitlements;
  v_row public.client_entitlements;
begin
  if p_user_id is null or not exists (select 1 from auth.users where id = p_user_id) then
    raise exception 'invalid user' using errcode = '22023';
  end if;

  if cardinality(v_powers) > 0 and p_expires_at is not null and p_expires_at <= now() then
    raise exception 'power expiration must be in the future' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('entitlements:' || p_user_id::text, 0));

  select * into v_previous from public.client_entitlements e where e.user_id = p_user_id;

  insert into public.client_entitlements (user_id, powers, powers_expires_at, updated_by)
  values (p_user_id, v_powers, case when cardinality(v_powers) = 0 then null else p_expires_at end, v_admin)
  on conflict (user_id) do update
    set powers = excluded.powers,
        powers_expires_at = excluded.powers_expires_at,
        updated_by = excluded.updated_by
  returning * into v_row;

  insert into public.admin_config_audit (actor_user_id, client_user_id, action, details)
  values (v_admin, p_user_id, 'powers_updated',
    jsonb_build_object(
      'previous', to_jsonb(coalesce(v_previous.powers, '{}'::integer[])),
      'previous_expires_at', v_previous.powers_expires_at,
      'powers', to_jsonb(v_row.powers),
      'expires_at', v_row.powers_expires_at));

  return v_row;
end;
$$;

create or replace function public.admin_set_client_dashboard(
  p_user_id uuid,
  p_hit_target_usd numeric,
  p_hit_window_minutes integer,
  p_withdrawals_enabled boolean,
  p_withdrawals_note text,
  p_show_history boolean,
  p_allow_export boolean,
  p_show_terminal boolean
)
returns public.client_entitlements
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.require_admin_uid();
  v_note text := nullif(pg_catalog.btrim(coalesce(p_withdrawals_note, '')), '');
  v_previous public.client_entitlements;
  v_row public.client_entitlements;
begin
  if p_user_id is null or not exists (select 1 from auth.users where id = p_user_id) then
    raise exception 'invalid user' using errcode = '22023';
  end if;
  if p_hit_target_usd is null or p_hit_target_usd <= 0 or p_hit_target_usd > 10000000 then
    raise exception 'target must be between 0 and 10000000 USD' using errcode = '22023';
  end if;
  if p_hit_window_minutes is null or p_hit_window_minutes < 1 or p_hit_window_minutes > 525600 then
    raise exception 'time window must be between 1 minute and 365 days' using errcode = '22023';
  end if;
  if v_note is not null and char_length(v_note) > 300 then
    raise exception 'withdrawals note is too long' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('entitlements:' || p_user_id::text, 0));

  select * into v_previous from public.client_entitlements e where e.user_id = p_user_id;

  insert into public.client_entitlements (
    user_id, hit_target_usd, hit_window_minutes, withdrawals_enabled, withdrawals_note,
    show_history, allow_export, show_terminal, updated_by
  ) values (
    p_user_id, round(p_hit_target_usd, 2), p_hit_window_minutes, coalesce(p_withdrawals_enabled, false), v_note,
    coalesce(p_show_history, true), coalesce(p_allow_export, true), coalesce(p_show_terminal, true), v_admin
  )
  on conflict (user_id) do update
    set hit_target_usd = excluded.hit_target_usd,
        hit_window_minutes = excluded.hit_window_minutes,
        withdrawals_enabled = excluded.withdrawals_enabled,
        withdrawals_note = excluded.withdrawals_note,
        show_history = excluded.show_history,
        allow_export = excluded.allow_export,
        show_terminal = excluded.show_terminal,
        updated_by = excluded.updated_by
  returning * into v_row;

  insert into public.admin_config_audit (actor_user_id, client_user_id, action, details)
  values (v_admin, p_user_id, 'dashboard_updated',
    jsonb_build_object(
      'hit_target_usd', v_row.hit_target_usd,
      'hit_window_minutes', v_row.hit_window_minutes,
      'withdrawals_enabled', v_row.withdrawals_enabled,
      'previous_withdrawals_enabled', coalesce(v_previous.withdrawals_enabled, false),
      'show_history', v_row.show_history,
      'allow_export', v_row.allow_export,
      'show_terminal', v_row.show_terminal));

  return v_row;
end;
$$;

-- Approving never activates a paid license on its own unless the admin asks for it
-- explicitly (p_activate). Activation reuses admin_activate_license, so the same
-- permission checks, locking and license audit apply, and it is atomic with the review.
create or replace function public.admin_review_request(
  p_request_id uuid,
  p_decision text,
  p_note text default null,
  p_apply_requested boolean default false,
  p_activate boolean default false,
  p_duration_days integer default 30
)
returns public.access_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.require_admin_uid();
  v_note text := nullif(pg_catalog.btrim(coalesce(p_note, '')), '');
  v_request public.access_requests;
begin
  if p_decision not in ('approve', 'reject') then
    raise exception 'invalid decision' using errcode = '22023';
  end if;
  if v_note is not null and char_length(v_note) > 500 then
    raise exception 'note is too long' using errcode = '22023';
  end if;
  if p_decision = 'reject' and (p_apply_requested or p_activate) then
    raise exception 'a rejected request cannot grant access' using errcode = '22023';
  end if;

  select * into v_request from public.access_requests where id = p_request_id for update;
  if not found then
    raise exception 'request not found' using errcode = 'P0002';
  end if;
  if v_request.status <> 'pending' then
    raise exception 'request was already reviewed' using errcode = '22023';
  end if;

  if p_decision = 'approve' and p_apply_requested then
    insert into public.client_entitlements (user_id, networks, powers, updated_by)
    values (v_request.user_id,
      public.normalize_networks(v_request.requested_networks),
      public.normalize_powers(v_request.requested_powers),
      v_admin)
    on conflict (user_id) do update
      set networks = excluded.networks, powers = excluded.powers, updated_by = excluded.updated_by;
  end if;

  if p_decision = 'approve' and p_activate then
    perform public.admin_activate_license(v_request.user_id, p_duration_days);
  end if;

  update public.access_requests
  set status = case when p_decision = 'approve' then 'approved' else 'rejected' end,
      admin_note = v_note,
      reviewed_by = v_admin,
      reviewed_at = now()
  where id = p_request_id
  returning * into v_request;

  insert into public.admin_config_audit (actor_user_id, client_user_id, action, details)
  values (v_admin, v_request.user_id,
    case when p_decision = 'approve' then 'request_approved' else 'request_rejected' end,
    jsonb_strip_nulls(jsonb_build_object(
      'request_id', v_request.id,
      'note', v_note,
      'applied_requested_config', p_decision = 'approve' and p_apply_requested,
      'license_activated', p_decision = 'approve' and p_activate)));

  return v_request;
end;
$$;

-- ---------------------------------------------------------------------------
-- Client-facing (derive everything from auth.uid(); no user id parameter)
-- ---------------------------------------------------------------------------

create or replace function public.request_plan_access(
  p_networks text[],
  p_powers integer[] default '{}',
  p_message text default null
)
returns public.access_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_networks text[];
  v_powers integer[];
  v_message text := nullif(pg_catalog.btrim(coalesce(p_message, '')), '');
  v_request public.access_requests;
begin
  if v_uid is null then
    raise exception 'authentication required' using errcode = '28000';
  end if;

  v_networks := public.normalize_networks(p_networks);
  v_powers := public.normalize_powers(p_powers);

  if cardinality(v_networks) = 0 then
    raise exception 'select at least one network' using errcode = '22023';
  end if;
  if v_message is not null and char_length(v_message) > 500 then
    raise exception 'message is too long' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('request:' || v_uid::text, 0));

  if exists (select 1 from public.access_requests r where r.user_id = v_uid and r.status = 'pending') then
    raise exception 'you already have a pending request' using errcode = '23505';
  end if;

  if (select count(*) from public.access_requests r
      where r.user_id = v_uid and r.created_at > now() - interval '24 hours') >= 5 then
    raise exception 'too many requests, try again later' using errcode = '54000';
  end if;

  insert into public.access_requests (user_id, requested_networks, requested_powers, message)
  values (v_uid, v_networks, v_powers, v_message)
  returning * into v_request;

  insert into public.admin_config_audit (actor_user_id, client_user_id, action, details)
  values (v_uid, v_uid, 'request_created',
    jsonb_build_object('request_id', v_request.id, 'networks', to_jsonb(v_networks), 'powers', to_jsonb(v_powers)));

  return v_request;
end;
$$;

create or replace function public.get_my_access()
returns table (
  access_state text,
  request_status text,
  request_created_at timestamptz,
  request_reviewed_at timestamptz,
  request_admin_note text,
  request_networks text[],
  request_powers integer[],
  license_expires_at timestamptz,
  networks text[],
  powers integer[],
  powers_expires_at timestamptz,
  hit_target_usd numeric,
  hit_window_minutes integer,
  withdrawals_enabled boolean,
  withdrawals_note text,
  show_history boolean,
  allow_export boolean,
  show_terminal boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'authentication required' using errcode = '28000';
  end if;

  return query
  select
    public.client_access_state(v_uid),
    r.status, r.created_at, r.reviewed_at, r.admin_note,
    coalesce(r.requested_networks, '{}'::text[]),
    coalesce(r.requested_powers, '{}'::integer[]),
    (select l.expires_at from public.licenses l
      where l.user_id = v_uid and l.status = 'active' and l.starts_at <= now()
        and (l.expires_at is null or l.expires_at > now())
      order by l.created_at desc limit 1),
    coalesce(e.networks, '{}'::text[]),
    case when e.powers_expires_at is null or e.powers_expires_at > now()
      then coalesce(e.powers, '{}'::integer[]) else '{}'::integer[] end,
    e.powers_expires_at,
    coalesce(e.hit_target_usd, 1500::numeric),
    coalesce(e.hit_window_minutes, 1440),
    coalesce(e.withdrawals_enabled, false),
    e.withdrawals_note,
    coalesce(e.show_history, true),
    coalesce(e.allow_export, true),
    coalesce(e.show_terminal, true)
  from (select 1) as one
  left join lateral (
    select * from public.access_requests ar where ar.user_id = v_uid order by ar.created_at desc limit 1
  ) r on true
  left join public.client_entitlements e on e.user_id = v_uid;
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants: authenticated may execute public API functions only.
-- ---------------------------------------------------------------------------

do $$
declare
  fn text;
begin
  foreach fn in array array[
    'public.admin_client_summary(uuid[])',
    'public.admin_get_client(uuid)',
    'public.admin_client_licenses(uuid)',
    'public.admin_client_requests(uuid)',
    'public.admin_list_requests(text, integer, integer)',
    'public.admin_upcoming_expirations(text, integer)',
    'public.admin_control_metrics()',
    'public.admin_client_history(uuid, integer)',
    'public.admin_set_client_networks(uuid, text[])',
    'public.admin_set_client_powers(uuid, integer[], timestamptz)',
    'public.admin_set_client_dashboard(uuid, numeric, integer, boolean, text, boolean, boolean, boolean)',
    'public.admin_review_request(uuid, text, text, boolean, boolean, integer)',
    'public.request_plan_access(text[], integer[], text)',
    'public.get_my_access()'
  ] loop
    execute format('revoke all on function %s from public, anon, authenticated', fn);
    execute format('grant execute on function %s to authenticated', fn);
  end loop;
end
$$;
