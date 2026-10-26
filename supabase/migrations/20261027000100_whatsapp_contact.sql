-- BULLION: optional customer WhatsApp contact + admin contact log.
-- Additive only. The table has RLS, no API grants; everything goes through
-- SECURITY DEFINER RPCs that scope to auth.uid() or require_admin_uid().

create table if not exists public.user_contact_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  whatsapp_e164 text check (whatsapp_e164 is null or whatsapp_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  whatsapp_consent boolean not null default false,
  whatsapp_consent_at timestamptz,
  request_id uuid references public.access_requests(id) on delete set null,
  updated_at timestamptz not null default now(),
  constraint contact_consent_needs_number check (not whatsapp_consent or whatsapp_e164 is not null)
);
alter table public.user_contact_preferences enable row level security;
revoke all privileges on table public.user_contact_preferences from public, anon, authenticated;
grant select, insert, update, delete on public.user_contact_preferences to service_role;

create or replace function public.get_my_contact_prefs()
returns table(whatsapp_e164 text, whatsapp_consent boolean, latest_request_id uuid)
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  return query
  select p.whatsapp_e164, coalesce(p.whatsapp_consent, false),
         (select r.id from public.access_requests r where r.user_id = v_uid order by r.created_at desc limit 1)
  from (select 1) one
  left join public.user_contact_preferences p on p.user_id = v_uid;
end;
$$;

create or replace function public.set_my_contact_prefs(p_whatsapp text, p_consent boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_request uuid;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  if p_whatsapp is null or btrim(p_whatsapp) = '' then
    delete from public.user_contact_preferences where user_id = v_uid;
    return;
  end if;
  if p_whatsapp !~ '^\+[1-9][0-9]{7,14}$' then
    raise exception 'invalid whatsapp number' using errcode = '22023';
  end if;
  select r.id into v_request from public.access_requests r
    where r.user_id = v_uid order by r.created_at desc limit 1;
  insert into public.user_contact_preferences
    (user_id, whatsapp_e164, whatsapp_consent, whatsapp_consent_at, request_id)
  values (v_uid, p_whatsapp, coalesce(p_consent, false),
          case when coalesce(p_consent, false) then now() else null end, v_request)
  on conflict (user_id) do update set
    whatsapp_e164 = excluded.whatsapp_e164,
    whatsapp_consent = excluded.whatsapp_consent,
    whatsapp_consent_at = case
      when excluded.whatsapp_consent and not public.user_contact_preferences.whatsapp_consent then now()
      when excluded.whatsapp_consent then public.user_contact_preferences.whatsapp_consent_at
      else null end,
    request_id = coalesce(excluded.request_id, public.user_contact_preferences.request_id),
    updated_at = now();
end;
$$;

create or replace function public.admin_get_lead_contacts(p_user_ids uuid[])
returns table(user_id uuid, whatsapp_e164 text, whatsapp_consent boolean, last_contact_channel text)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.require_admin_uid();
  if cardinality(p_user_ids) > 50 then raise exception 'too many ids' using errcode = '22023'; end if;
  return query
  select u.id, p.whatsapp_e164, coalesce(p.whatsapp_consent, false),
         (select a.details->>'channel' from public.admin_config_audit a
           where a.client_user_id = u.id and a.action = 'lead_contact_logged'
           order by a.occurred_at desc limit 1)
  from unnest(p_user_ids) as u(id)
  left join public.user_contact_preferences p on p.user_id = u.id;
end;
$$;

create or replace function public.admin_log_lead_contact(p_user_id uuid, p_channel text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_actor uuid;
begin
  v_actor := public.require_admin_uid();
  if p_user_id is null or p_channel not in ('whatsapp', 'telegram', 'email', 'phone') then
    raise exception 'invalid contact log' using errcode = '22023';
  end if;
  insert into public.sales_lead_pipeline (user_id, stage, last_contact_at, updated_by)
  values (p_user_id, 'contactado', now(), v_actor)
  on conflict (user_id) do update set
    stage = case when public.sales_lead_pipeline.stage = 'nuevo' then 'contactado' else public.sales_lead_pipeline.stage end,
    last_contact_at = now(),
    updated_by = v_actor,
    updated_at = now();
  insert into public.admin_config_audit (actor_user_id, client_user_id, action, details)
  values (v_actor, p_user_id, 'lead_contact_logged', jsonb_build_object('channel', p_channel));
end;
$$;

-- Transactional welcome email ledger shares the outreach table.
alter table public.lead_outreach_delivery drop constraint if exists lead_outreach_delivery_stage_check;
alter table public.lead_outreach_delivery
  add constraint lead_outreach_delivery_stage_check check (stage in ('welcome', '24h', '72h'));

revoke all on function public.get_my_contact_prefs() from public, anon, authenticated;
revoke all on function public.set_my_contact_prefs(text, boolean) from public, anon, authenticated;
revoke all on function public.admin_get_lead_contacts(uuid[]) from public, anon, authenticated;
revoke all on function public.admin_log_lead_contact(uuid, text) from public, anon, authenticated;
grant execute on function public.get_my_contact_prefs() to authenticated;
grant execute on function public.set_my_contact_prefs(text, boolean) to authenticated;
grant execute on function public.admin_get_lead_contacts(uuid[]) to authenticated;
grant execute on function public.admin_log_lead_contact(uuid, text) to authenticated;
