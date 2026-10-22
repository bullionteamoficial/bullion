-- BULLION: per-client "Modo Grabación DEMO".
-- Additive and idempotent. One boolean per user on the existing client_entitlements row,
-- written only through an admin-guarded RPC (audited) and read through self-scoped RPCs.
-- Licenses, networks, powers and every other dashboard setting are never touched.

alter table public.client_entitlements
  add column if not exists demo_recording_mode boolean not null default false;

-- Admin: read the flag for one client.
create or replace function public.admin_get_demo_recording_mode(p_user_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin_uid();
  return coalesce(
    (select e.demo_recording_mode from public.client_entitlements e where e.user_id = p_user_id),
    false
  );
end;
$$;

-- Admin: enable/disable the flag for one client. Audited only when the value changes.
create or replace function public.admin_set_demo_recording_mode(p_user_id uuid, p_enabled boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.require_admin_uid();
  v_previous boolean;
begin
  if p_user_id is null or p_enabled is null or not exists (select 1 from auth.users where id = p_user_id) then
    raise exception 'invalid demo recording mode request' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('entitlements:' || p_user_id::text, 0));

  select e.demo_recording_mode into v_previous
  from public.client_entitlements e
  where e.user_id = p_user_id;

  insert into public.client_entitlements (user_id, demo_recording_mode, updated_by)
  values (p_user_id, p_enabled, v_admin)
  on conflict (user_id) do update
    set demo_recording_mode = excluded.demo_recording_mode,
        updated_by = excluded.updated_by;

  if coalesce(v_previous, false) is distinct from p_enabled then
    insert into public.admin_config_audit (actor_user_id, client_user_id, action, details)
    values (
      v_admin,
      p_user_id,
      case when p_enabled then 'demo_recording_enabled' else 'demo_recording_disabled' end,
      jsonb_build_object('previous', coalesce(v_previous, false), 'enabled', p_enabled)
    );
  end if;

  return p_enabled;
end;
$$;

-- Client: read only their own flag. Cannot be used to read or change anyone else's.
create or replace function public.get_my_demo_recording_mode()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select e.demo_recording_mode from public.client_entitlements e where e.user_id = auth.uid()),
    false
  );
$$;

revoke all on function public.admin_get_demo_recording_mode(uuid) from public, anon, authenticated;
revoke all on function public.admin_set_demo_recording_mode(uuid, boolean) from public, anon, authenticated;
revoke all on function public.get_my_demo_recording_mode() from public, anon, authenticated;

grant execute on function public.admin_get_demo_recording_mode(uuid) to authenticated;
grant execute on function public.admin_set_demo_recording_mode(uuid, boolean) to authenticated;
grant execute on function public.get_my_demo_recording_mode() to authenticated;
