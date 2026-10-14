-- Run only against an isolated Supabase branch with three confirmed test users.
-- Before running, configure these session settings with UUIDs from that branch:
--   test.admin_id, test.non_admin_id, test.client_id
-- The transaction is always rolled back.

begin;

select set_config(
  'request.jwt.claims',
  json_build_object('sub', current_setting('test.non_admin_id'), 'role', 'authenticated')::text,
  true
);

do $$
begin
  begin
    perform public.admin_activate_license(current_setting('test.client_id')::uuid, 30);
    raise exception 'expected non-admin activation to fail';
  exception
    when insufficient_privilege then null;
  end;
end;
$$;

select set_config(
  'request.jwt.claims',
  json_build_object('sub', current_setting('test.admin_id'), 'role', 'authenticated')::text,
  true
);

delete from public.licenses
where user_id = current_setting('test.client_id')::uuid;

select public.admin_activate_license(current_setting('test.client_id')::uuid, 30);

do $$
begin
  if not exists (
    select 1
    from public.licenses
    where user_id = current_setting('test.client_id')::uuid
      and status = 'active'
      and starts_at <= now()
      and expires_at > now()
  ) then
    raise exception 'activation did not create an active license';
  end if;

  if not exists (
    select 1
    from public.admin_license_audit
    where client_user_id = current_setting('test.client_id')::uuid
      and operation = 'activate'
      and previous_values is null
      and new_values is not null
  ) then
    raise exception 'activation audit record missing';
  end if;
end;
$$;

do $$
begin
  begin
    perform public.admin_activate_license(current_setting('test.client_id')::uuid, 30);
    raise exception 'expected duplicate activation to fail';
  exception
    when unique_violation then null;
  end;
end;
$$;

do $$
declare
  v_license_id uuid;
  v_old_expiry timestamptz;
  v_new_expiry timestamptz;
begin
  select id, expires_at
  into v_license_id, v_old_expiry
  from public.licenses
  where user_id = current_setting('test.client_id')::uuid
    and status = 'active'
  order by created_at desc
  limit 1;

  perform public.admin_renew_license(v_license_id, 10);

  select expires_at into v_new_expiry
  from public.licenses
  where id = v_license_id;

  if v_new_expiry <> v_old_expiry + interval '10 days' then
    raise exception 'current license was not extended from its existing expiry';
  end if;
end;
$$;

update public.licenses
set status = 'revoked'
where user_id = current_setting('test.client_id')::uuid
  and status = 'active';

do $$
declare
  v_license_id uuid;
  v_expiry timestamptz;
begin
  insert into public.licenses (user_id, status, starts_at, expires_at)
  values (
    current_setting('test.client_id')::uuid,
    'expired',
    now() - interval '40 days',
    now() - interval '10 days'
  )
  returning id into v_license_id;

  perform public.admin_renew_license(v_license_id, 15);

  select expires_at into v_expiry
  from public.licenses
  where id = v_license_id;

  if v_expiry < now() + interval '14 days 23 hours' then
    raise exception 'expired license was not renewed from the current time';
  end if;
end;
$$;

update public.licenses
set status = 'revoked'
where user_id = current_setting('test.client_id')::uuid
  and status = 'active';

do $$
declare
  v_license_id uuid;
begin
  insert into public.licenses (user_id, status, starts_at, expires_at)
  values (
    current_setting('test.client_id')::uuid,
    'revoked',
    now() - interval '1 day',
    now() + interval '29 days'
  )
  returning id into v_license_id;

  begin
    perform public.admin_renew_license(v_license_id, 30);
    raise exception 'expected revoked renewal to fail';
  exception
    when invalid_parameter_value then null;
  end;
end;
$$;

do $$
declare
  v_license_id uuid;
begin
  insert into public.licenses (user_id, status, starts_at, expires_at)
  values (
    current_setting('test.client_id')::uuid,
    'active',
    now() - interval '1 day',
    null
  )
  returning id into v_license_id;

  begin
    perform public.admin_renew_license(v_license_id, 30);
    raise exception 'expected non-expiring renewal to fail';
  exception
    when invalid_parameter_value then null;
  end;
end;
$$;

do $$
declare
  v_license_id uuid;
begin
  select id into v_license_id
  from public.licenses
  where user_id = current_setting('test.client_id')::uuid
    and status = 'active'
    and expires_at is not null
  order by created_at
  limit 1;

  perform public.admin_revoke_license(v_license_id);

  if not exists (
    select 1 from public.licenses where id = v_license_id and status = 'revoked'
  ) then
    raise exception 'license was not revoked';
  end if;

  if not exists (
    select 1
    from public.admin_license_audit
    where license_id = v_license_id
      and operation = 'revoke'
      and previous_values is not null
      and new_values is not null
  ) then
    raise exception 'revocation audit record missing';
  end if;
end;
$$;

-- Concurrency test (run in two sessions on an isolated branch):
-- 1. Begin both transactions with the same test.client_id and authenticated admin claims.
-- 2. Call admin_activate_license(test.client_id, 30) simultaneously.
-- 3. Exactly one call must succeed; the other must fail after the advisory lock is released.
-- 4. Verify that one current active license and one activation audit row exist, then roll back.

rollback;
