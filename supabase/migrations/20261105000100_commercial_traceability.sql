-- BULLION: commercial traceability (Welcome, pricing snapshot, UTM, manual payments).
--
-- Additive and non-destructive: no existing column, function, grant or row is altered
-- except for adding nullable/defaulted columns to public.access_requests.
-- Existing data represented elsewhere is REUSED, not duplicated:
--   * Requested networks / powers ........ access_requests.requested_networks / requested_powers
--   * Request date and status ............ access_requests.created_at / status / reviewed_at
--   * Activation and expiry dates ........ public.licenses.starts_at / expires_at (linked by license_id)
--   * Power x2 add-on amount ............. derived from the pricing snapshot (initial/renewal price)
--
-- Depends on: 20261016000100_admin_control_center.sql, 20261027000100_whatsapp_contact.sql.
-- Security model unchanged: new table has RLS enabled with no policy and no API privileges;
-- every read/write goes through SECURITY DEFINER functions that derive the caller from
-- auth.uid() or call require_admin_uid().

alter table public.access_requests
  add column if not exists license_type text
    check (license_type is null or license_type in ('network', 'multi_chain')),
  add column if not exists welcome_requested boolean not null default false,
  add column if not exists welcome_status text not null default 'none'
    check (welcome_status in ('none', 'pending', 'approved', 'denied')),
  add column if not exists initial_price_usd numeric(10, 2)
    check (initial_price_usd is null or (initial_price_usd >= 0 and initial_price_usd <= 100000)),
  add column if not exists renewal_price_usd numeric(10, 2)
    check (renewal_price_usd is null or (renewal_price_usd >= 0 and renewal_price_usd <= 100000)),
  add column if not exists price_pending boolean not null default false,
  add column if not exists pricing_version text
    check (pricing_version is null or char_length(pricing_version) <= 40),
  add column if not exists contact_channel text
    check (contact_channel is null or contact_channel in ('whatsapp', 'telegram', 'email')),
  add column if not exists contact_valid boolean not null default false,
  add column if not exists telegram_handle text
    check (telegram_handle is null or telegram_handle ~ '^@[A-Za-z0-9_]{5,32}$'),
  add column if not exists utm_source text check (utm_source is null or char_length(utm_source) <= 100),
  add column if not exists utm_medium text check (utm_medium is null or char_length(utm_medium) <= 100),
  add column if not exists utm_campaign text check (utm_campaign is null or char_length(utm_campaign) <= 100),
  add column if not exists utm_content text check (utm_content is null or char_length(utm_content) <= 100),
  add column if not exists payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'confirmed')),
  add column if not exists payment_confirmed_at timestamptz,
  add column if not exists authorized_initial_usd numeric(10, 2)
    check (authorized_initial_usd is null or (authorized_initial_usd >= 0 and authorized_initial_usd <= 100000)),
  add column if not exists license_id uuid references public.licenses(id) on delete set null,
  add column if not exists notification_status text not null default 'pending'
    check (notification_status in ('pending', 'sent', 'skipped', 'failed'));

-- Requests created by the Welcome build (before this migration) only carried a text marker.
update public.access_requests
set welcome_requested = true, welcome_status = 'pending'
where status = 'pending'
  and welcome_status = 'none'
  and message like 'Oferta Welcome solicitada%';

create index if not exists access_requests_welcome_idx
  on public.access_requests (created_at desc) where welcome_status = 'pending';

-- One row per manually confirmed payment (first month or voluntary renewal).
create table if not exists public.commercial_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid references public.access_requests(id) on delete set null,
  license_id uuid references public.licenses(id) on delete set null,
  kind text not null check (kind in ('first_month', 'renewal')),
  amount_usd numeric(10, 2) not null check (amount_usd >= 0 and amount_usd <= 100000),
  welcome_applied boolean not null default false,
  note text check (note is null or char_length(note) <= 300),
  confirmed_by uuid not null,
  confirmed_at timestamptz not null default now(),
  constraint commercial_payments_welcome_is_first_month check (not welcome_applied or kind = 'first_month')
);

-- Hard guarantee: a user can receive the Welcome price only once.
create unique index if not exists commercial_payments_one_welcome_per_user_idx
  on public.commercial_payments (user_id) where welcome_applied;
create index if not exists commercial_payments_user_idx
  on public.commercial_payments (user_id, confirmed_at desc);

alter table public.commercial_payments enable row level security;
revoke all privileges on table public.commercial_payments from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Client-facing: one atomic call that creates the request AND its commercial snapshot.
-- ---------------------------------------------------------------------------

create or replace function public.request_plan_access_commercial(
  p_networks text[],
  p_powers integer[],
  p_message text,
  p_license_type text,
  p_welcome boolean,
  p_initial_price numeric,
  p_renewal_price numeric,
  p_price_pending boolean,
  p_pricing_version text,
  p_contact_channel text,
  p_whatsapp_e164 text,
  p_telegram text,
  p_utm_source text default null,
  p_utm_medium text default null,
  p_utm_campaign text default null,
  p_utm_content text default null
)
returns public.access_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_request public.access_requests;
  v_networks text[];
  v_welcome boolean;
  v_telegram text := nullif(pg_catalog.btrim(coalesce(p_telegram, '')), '');
  v_valid boolean;
begin
  if v_uid is null then
    raise exception 'authentication required' using errcode = '28000';
  end if;
  if p_license_type is null or p_license_type not in ('network', 'multi_chain') then
    raise exception 'invalid license type' using errcode = '22023';
  end if;
  if p_contact_channel is null or p_contact_channel not in ('whatsapp', 'telegram', 'email') then
    raise exception 'invalid contact channel' using errcode = '22023';
  end if;

  v_networks := public.normalize_networks(p_networks);
  -- Welcome is only meaningful for exactly one individual Network.
  v_welcome := coalesce(p_welcome, false) and p_license_type = 'network' and cardinality(v_networks) = 1;

  if v_telegram is not null and v_telegram !~ '^@[A-Za-z0-9_]{5,32}$' then
    raise exception 'invalid telegram handle' using errcode = '22023';
  end if;
  if p_whatsapp_e164 is not null and p_whatsapp_e164 !~ '^\+[1-9][0-9]{7,14}$' then
    raise exception 'invalid whatsapp number' using errcode = '22023';
  end if;

  -- A valid contact means: a consented WhatsApp number, a Telegram handle, or the account e-mail.
  v_valid := case p_contact_channel
    when 'whatsapp' then p_whatsapp_e164 is not null
      or exists (select 1 from public.user_contact_preferences c
                 where c.user_id = v_uid and c.whatsapp_consent and c.whatsapp_e164 is not null)
    when 'telegram' then v_telegram is not null
    else true
  end;
  if not v_valid then
    raise exception 'a valid contact is required' using errcode = '22023';
  end if;

  -- Re-uses every existing check: one pending request, rate limit, audit row, advisory lock.
  v_request := public.request_plan_access(p_networks, p_powers, p_message);

  if p_whatsapp_e164 is not null then
    insert into public.user_contact_preferences (user_id, whatsapp_e164, whatsapp_consent, whatsapp_consent_at, request_id)
    values (v_uid, p_whatsapp_e164, true, now(), v_request.id)
    on conflict (user_id) do update set
      whatsapp_e164 = excluded.whatsapp_e164,
      whatsapp_consent = true,
      whatsapp_consent_at = coalesce(public.user_contact_preferences.whatsapp_consent_at, now()),
      request_id = excluded.request_id,
      updated_at = now();
  end if;

  update public.access_requests r
  set license_type = p_license_type,
      welcome_requested = v_welcome,
      welcome_status = case when v_welcome then 'pending' else 'none' end,
      initial_price_usd = p_initial_price,
      renewal_price_usd = p_renewal_price,
      price_pending = coalesce(p_price_pending, false),
      pricing_version = left(nullif(pg_catalog.btrim(coalesce(p_pricing_version, '')), ''), 40),
      contact_channel = p_contact_channel,
      contact_valid = true,
      telegram_handle = case when p_contact_channel = 'telegram' then v_telegram else null end,
      utm_source = left(nullif(pg_catalog.btrim(coalesce(p_utm_source, '')), ''), 100),
      utm_medium = left(nullif(pg_catalog.btrim(coalesce(p_utm_medium, '')), ''), 100),
      utm_campaign = left(nullif(pg_catalog.btrim(coalesce(p_utm_campaign, '')), ''), 100),
      utm_content = left(nullif(pg_catalog.btrim(coalesce(p_utm_content, '')), ''), 100)
  where r.id = v_request.id
  returning r.* into v_request;

  return v_request;
end;
$$;

-- Owner-only, one-way: records whether the team notification was delivered.
create or replace function public.record_request_notification(p_request_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'authentication required' using errcode = '28000';
  end if;
  if p_status not in ('sent', 'skipped', 'failed') then
    raise exception 'invalid status' using errcode = '22023';
  end if;
  update public.access_requests
  set notification_status = p_status
  where id = p_request_id and user_id = auth.uid() and notification_status = 'pending';
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin
-- ---------------------------------------------------------------------------

create or replace function public.admin_list_commercial_requests(
  p_filter text default 'pending',
  p_page integer default 1,
  p_page_size integer default 20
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
  license_type text,
  welcome_requested boolean,
  welcome_status text,
  previous_welcome boolean,
  initial_price_usd numeric,
  renewal_price_usd numeric,
  price_pending boolean,
  pricing_version text,
  contact_channel text,
  contact_valid boolean,
  telegram_handle text,
  whatsapp_e164 text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  payment_status text,
  payment_confirmed_at timestamptz,
  authorized_initial_usd numeric,
  license_starts_at timestamptz,
  license_expires_at timestamptz,
  notification_status text,
  total_filtered bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_filter text := case lower(trim(coalesce(p_filter, 'pending')))
    when 'pending' then 'pending'
    when 'approved' then 'approved'
    when 'rejected' then 'rejected'
    when 'welcome' then 'welcome'
    when 'quoted' then 'quoted'
    else 'all'
  end;
  v_size integer := least(greatest(coalesce(p_page_size, 20), 1), 100);
  v_page integer := least(greatest(coalesce(p_page, 1), 1), 100000);
begin
  perform public.require_admin_uid();

  return query
  with filtered as (
    select r.*
    from public.access_requests r
    where case v_filter
      when 'all' then true
      when 'welcome' then r.status = 'pending' and r.welcome_status = 'pending'
      when 'quoted' then r.status = 'pending' and r.requested_powers && array[4, 8, 12]
      else r.status = v_filter
    end
  ),
  counted as (
    select f.*, count(*) over ()::bigint as total_filtered from filtered f
  )
  select
    c.id, c.user_id, u.email::text, c.requested_networks, c.requested_powers,
    c.message, c.status, c.admin_note, c.created_at, c.reviewed_at,
    public.client_access_state(c.user_id),
    c.license_type, c.welcome_requested, c.welcome_status,
    exists (select 1 from public.commercial_payments p where p.user_id = c.user_id and p.welcome_applied),
    c.initial_price_usd, c.renewal_price_usd, c.price_pending, c.pricing_version,
    c.contact_channel, c.contact_valid, c.telegram_handle,
    (select cp.whatsapp_e164 from public.user_contact_preferences cp
      where cp.user_id = c.user_id and cp.whatsapp_consent),
    c.utm_source, c.utm_medium, c.utm_campaign, c.utm_content,
    c.payment_status, c.payment_confirmed_at, c.authorized_initial_usd,
    l.starts_at, l.expires_at,
    c.notification_status,
    c.total_filtered
  from counted c
  join auth.users u on u.id = c.user_id
  left join public.licenses l on l.id = c.license_id
  order by (c.status = 'pending') desc, c.created_at desc
  offset (v_page - 1) * v_size
  limit v_size;
end;
$$;

create or replace function public.admin_set_welcome_eligibility(
  p_request_id uuid,
  p_decision text,
  p_note text default null
)
returns public.access_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.require_admin_uid();
  v_request public.access_requests;
begin
  if p_decision not in ('approve', 'deny') then
    raise exception 'invalid decision' using errcode = '22023';
  end if;

  select * into v_request from public.access_requests where id = p_request_id for update;
  if not found then
    raise exception 'request not found' using errcode = 'P0002';
  end if;
  if v_request.status <> 'pending' or not v_request.welcome_requested then
    raise exception 'request does not have a pending welcome decision' using errcode = '22023';
  end if;
  if p_decision = 'approve'
     and exists (select 1 from public.commercial_payments p where p.user_id = v_request.user_id and p.welcome_applied) then
    raise exception 'welcome was already applied to this user' using errcode = '22023';
  end if;

  update public.access_requests
  set welcome_status = case when p_decision = 'approve' then 'approved' else 'denied' end
  where id = p_request_id
  returning * into v_request;

  insert into public.admin_config_audit (actor_user_id, client_user_id, action, details)
  values (v_admin, v_request.user_id,
    case when p_decision = 'approve' then 'welcome_approved' else 'welcome_denied' end,
    jsonb_strip_nulls(jsonb_build_object('request_id', v_request.id,
      'note', left(nullif(pg_catalog.btrim(coalesce(p_note, '')), ''), 300))));

  return v_request;
end;
$$;

-- Approves/rejects a request and, when the admin confirms a manual payment, records it
-- atomically with the entitlement assignment and license activation. The caller (server
-- action) is responsible for validating the amount against the pricing source of truth;
-- the database enforces the Welcome rules that cannot be bypassed.
create or replace function public.admin_review_request_commercial(
  p_request_id uuid,
  p_decision text,
  p_note text,
  p_apply_requested boolean,
  p_activate boolean,
  p_duration_days integer,
  p_payment_amount numeric,
  p_welcome_applied boolean
)
returns public.access_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.require_admin_uid();
  v_request public.access_requests;
  v_license uuid;
  v_paid boolean := p_payment_amount is not null;
begin
  select * into v_request from public.access_requests where id = p_request_id for update;
  if not found then
    raise exception 'request not found' using errcode = 'P0002';
  end if;
  if v_request.status <> 'pending' then
    raise exception 'request was already reviewed' using errcode = '22023';
  end if;

  if p_decision = 'approve' and (p_apply_requested or p_activate) and not v_paid then
    raise exception 'a confirmed payment is required' using errcode = '22023';
  end if;
  if p_decision = 'reject' and v_paid then
    raise exception 'a rejected request cannot record a payment' using errcode = '22023';
  end if;
  if coalesce(p_welcome_applied, false) and v_request.welcome_status <> 'approved' then
    raise exception 'welcome eligibility is not approved' using errcode = '22023';
  end if;

  if v_paid then
    -- The unique index commercial_payments_one_welcome_per_user_idx rejects a second Welcome.
    insert into public.commercial_payments (user_id, request_id, kind, amount_usd, welcome_applied, note, confirmed_by)
    values (v_request.user_id, v_request.id, 'first_month', p_payment_amount,
            coalesce(p_welcome_applied, false), left(nullif(pg_catalog.btrim(coalesce(p_note, '')), ''), 300), v_admin);
    update public.access_requests
    set payment_status = 'confirmed', payment_confirmed_at = now(), authorized_initial_usd = p_payment_amount
    where id = v_request.id;
  end if;

  v_request := public.admin_review_request(
    p_request_id, p_decision, p_note, p_apply_requested, p_activate, p_duration_days);

  if p_decision = 'approve' and p_activate then
    select l.id into v_license
    from public.licenses l
    where l.user_id = v_request.user_id and l.status = 'active'
    order by l.created_at desc
    limit 1;
    update public.access_requests set license_id = v_license where id = v_request.id
    returning * into v_request;
    update public.commercial_payments set license_id = v_license
    where request_id = v_request.id and kind = 'first_month';
  end if;

  return v_request;
end;
$$;

-- Voluntary, manual renewal: extends the license and records the confirmed payment atomically.
create or replace function public.admin_record_renewal(
  p_license_id uuid,
  p_duration_days integer,
  p_payment_amount numeric,
  p_note text default null
)
returns public.licenses
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.require_admin_uid();
  v_license public.licenses;
begin
  if p_payment_amount is null or p_payment_amount < 0 or p_payment_amount > 100000 then
    raise exception 'a confirmed payment amount is required' using errcode = '22023';
  end if;

  v_license := public.admin_renew_license(p_license_id, p_duration_days);

  insert into public.commercial_payments (user_id, license_id, kind, amount_usd, note, confirmed_by)
  values (v_license.user_id, v_license.id, 'renewal', p_payment_amount,
          left(nullif(pg_catalog.btrim(coalesce(p_note, '')), ''), 300), v_admin);

  insert into public.admin_config_audit (actor_user_id, client_user_id, action, details)
  values (v_admin, v_license.user_id, 'renewal_payment_confirmed',
    jsonb_build_object('license_id', v_license.id, 'amount_usd', p_payment_amount, 'days', p_duration_days));

  return v_license;
end;
$$;

-- Single request, used by the server to recompute the authorized price before confirming.
create or replace function public.admin_get_request(p_request_id uuid)
returns public.access_requests
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_request public.access_requests;
begin
  perform public.require_admin_uid();
  select * into v_request from public.access_requests where id = p_request_id;
  if not found then
    raise exception 'request not found' using errcode = 'P0002';
  end if;
  return v_request;
end;
$$;

create or replace function public.admin_client_payments(p_user_id uuid)
returns table (
  id uuid,
  kind text,
  amount_usd numeric,
  welcome_applied boolean,
  note text,
  confirmed_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin_uid();
  return query
  select p.id, p.kind, p.amount_usd, p.welcome_applied, p.note, p.confirmed_at
  from public.commercial_payments p
  where p.user_id = p_user_id
  order by p.confirmed_at desc
  limit 50;
end;
$$;

-- Funnel per campaign over a window. Counts only; no personal data.
create or replace function public.admin_commercial_funnel(p_days integer default 30)
returns table (
  campaign text,
  requests bigint,
  welcome_requests bigint,
  valid_contacts bigint,
  paid bigint,
  activated bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_days integer := least(greatest(coalesce(p_days, 30), 1), 365);
begin
  perform public.require_admin_uid();
  return query
  select coalesce(r.utm_campaign, '(directo)'),
         count(*)::bigint,
         count(*) filter (where r.welcome_requested)::bigint,
         count(*) filter (where r.contact_valid)::bigint,
         count(*) filter (where r.payment_status = 'confirmed')::bigint,
         count(*) filter (where r.license_id is not null)::bigint
  from public.access_requests r
  where r.created_at > now() - make_interval(days => v_days)
  group by 1
  order by 2 desc, 1
  limit 25;
end;
$$;

do $$
declare
  fn text;
begin
  foreach fn in array array[
    'public.request_plan_access_commercial(text[], integer[], text, text, boolean, numeric, numeric, boolean, text, text, text, text, text, text, text, text)',
    'public.record_request_notification(uuid, text)',
    'public.admin_list_commercial_requests(text, integer, integer)',
    'public.admin_set_welcome_eligibility(uuid, text, text)',
    'public.admin_review_request_commercial(uuid, text, text, boolean, boolean, integer, numeric, boolean)',
    'public.admin_record_renewal(uuid, integer, numeric, text)',
    'public.admin_get_request(uuid)',
    'public.admin_client_payments(uuid)',
    'public.admin_commercial_funnel(integer)'
  ] loop
    execute format('revoke all on function %s from public, anon, authenticated', fn);
    execute format('grant execute on function %s to authenticated', fn);
  end loop;
end
$$;
