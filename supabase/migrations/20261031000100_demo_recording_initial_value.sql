-- BULLION: configurable initial accumulated value for per-client DEMO recording mode.
-- This migration is additive, idempotent and must be applied only after review.

alter table public.client_entitlements
  add column if not exists demo_recording_initial_value numeric not null default 0;

do $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'client_entitlements_demo_recording_initial_value_valid'
      and conrelid = 'public.client_entitlements'::regclass
  ) then
    alter table public.client_entitlements
      add constraint client_entitlements_demo_recording_initial_value_valid
      check (
        demo_recording_initial_value >= 0
        and demo_recording_initial_value = round(demo_recording_initial_value, 2)
      );
  end if;
end;
$$;

create or replace function public.admin_get_demo_recording_initial_value(p_user_id uuid)
returns numeric
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin_uid();
  return coalesce(
    (select e.demo_recording_initial_value from public.client_entitlements e where e.user_id = p_user_id),
    0
  );
end;
$$;

create or replace function public.admin_set_demo_recording_initial_value(p_user_id uuid, p_value numeric)
returns numeric
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin uuid := public.require_admin_uid();
  v_previous numeric;
begin
  if p_user_id is null
    or p_value is null
    or p_value < 0
    or p_value <> round(p_value, 2)
    or not exists (select 1 from auth.users where id = p_user_id)
  then
    raise exception 'invalid demo recording initial value' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('entitlements:' || p_user_id::text, 0));

  select e.demo_recording_initial_value
  into v_previous
  from public.client_entitlements e
  where e.user_id = p_user_id
    and e.demo_recording_mode = true
  for update;

  if not found then
    raise exception 'demo recording mode must be enabled' using errcode = '22023';
  end if;

  if v_previous is distinct from p_value then
    update public.client_entitlements
    set demo_recording_initial_value = p_value,
        updated_by = v_admin
    where user_id = p_user_id;

    insert into public.admin_config_audit (actor_user_id, client_user_id, action, details)
    values (
      v_admin,
      p_user_id,
      'demo_recording_initial_value_updated',
      jsonb_build_object('previous', v_previous, 'value', p_value)
    );
  end if;

  return p_value;
end;
$$;

create or replace function public.get_my_demo_recording_initial_value()
returns numeric
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select e.demo_recording_initial_value
      from public.client_entitlements e
      where e.user_id = auth.uid()
        and e.demo_recording_mode = true
    ),
    0
  );
$$;

revoke all on function public.admin_get_demo_recording_initial_value(uuid) from public, anon, authenticated;
revoke all on function public.admin_set_demo_recording_initial_value(uuid, numeric) from public, anon, authenticated;
revoke all on function public.get_my_demo_recording_initial_value() from public, anon, authenticated;

grant execute on function public.admin_get_demo_recording_initial_value(uuid) to authenticated;
grant execute on function public.admin_set_demo_recording_initial_value(uuid, numeric) to authenticated;
grant execute on function public.get_my_demo_recording_initial_value() to authenticated;
