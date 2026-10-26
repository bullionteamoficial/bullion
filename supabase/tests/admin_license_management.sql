-- Run only against an isolated Supabase branch with disposable confirmed users.
-- Never run this suite in Production: ROLLBACK does not make arbitrary tests safe
-- against triggers, external integrations, concurrent sessions, or mistakes.
-- Required psql variables: admin_id, non_admin_id, client_id.

\if :{?admin_id}
\else
  \echo 'missing required psql variable: admin_id'
  \quit 2
\endif
\if :{?non_admin_id}
\else
  \echo 'missing required psql variable: non_admin_id'
  \quit 2
\endif
\if :{?client_id}
\else
  \echo 'missing required psql variable: client_id'
  \quit 2
\endif

select set_config('test.admin_id', :'admin_id', false);
select set_config('test.non_admin_id', :'non_admin_id', false);
select set_config('test.client_id', :'client_id', false);

begin;

-- Seed an isolated fixture before impersonating the non-admin caller.
delete from public.licenses
where user_id = current_setting('test.client_id')::uuid;

insert into public.licenses (user_id, status, starts_at, expires_at)
values (
  current_setting('test.client_id')::uuid,
  'expired',
  now() - interval '40 days',
  now() - interval '10 days'
);

select set_config(
  'request.jwt.claims',
  json_build_object('sub', current_setting('test.non_admin_id'), 'role', 'authenticated')::text,
  true
);

-- A normal authenticated user cannot call any management operation.
do $$
declare
  v_license_id uuid;
begin
  select id into v_license_id
  from public.licenses
  where user_id = current_setting('test.client_id')::uuid
  limit 1;

  begin
    perform public.admin_activate_license(current_setting('test.client_id')::uuid, 30);
    raise exception 'expected non-admin activation to fail';
  exception when insufficient_privilege then null;
  end;

  if v_license_id is not null then
    begin
      perform public.admin_renew_license(v_license_id, 30);
      raise exception 'expected non-admin renewal to fail';
    exception when insufficient_privilege then null;
    end;

    begin
      perform public.admin_revoke_license(v_license_id);
      raise exception 'expected non-admin revocation to fail';
    exception when insufficient_privilege then null;
    end;
  end if;
end;
$$;

-- The CRM read RPC is executable by authenticated callers but rejects non-admins.
do $$
begin
  begin
    perform public.admin_sales_opportunities(null, 'all', 'all', 'newest', 1, 25);
    raise exception 'expected non-admin CRM query to fail';
  exception when insufficient_privilege then null;
  end;
end;
$$;

select set_config(
  'request.jwt.claims',
  json_build_object('sub', current_setting('test.admin_id'), 'role', 'authenticated')::text,
  true
);

-- Admin CRM queries return a complete, count-bearing payload and validate inputs.
do $$
declare
  v_result jsonb;
begin
  v_result := public.admin_sales_opportunities(null, 'all', 'all', 'newest', 1, 25);
  if jsonb_typeof(v_result->'rows') <> 'array'
     or not (v_result ? 'total_filtered')
     or not (v_result ? 'new_count')
     or not (v_result ? 'following_count')
     or not (v_result ? 'due_count') then
    raise exception 'invalid CRM query payload';
  end if;
  begin
    perform public.admin_sales_opportunities(null, 'invalid', 'all', 'newest', 1, 25);
    raise exception 'expected invalid CRM filter to fail';
  exception when invalid_parameter_value then null;
  end;
end;
$$;

-- Cleanup is acceptable only because test.client_id is a disposable isolated user.
delete from public.licenses
where user_id = current_setting('test.client_id')::uuid;

select public.admin_activate_license(current_setting('test.client_id')::uuid, 30);

do $$
declare
  v_license_id uuid;
begin
  select id into strict v_license_id
  from public.licenses
  where user_id = current_setting('test.client_id')::uuid
    and status = 'active';

  if not exists (
    select 1 from public.admin_license_audit
    where license_id = v_license_id
      and admin_user_id = current_setting('test.admin_id')::uuid
      and operation = 'activate'
      and previous_values is null
      and new_values ->> 'status' = 'active'
  ) then
    raise exception 'activation audit record is incomplete';
  end if;
end;
$$;

-- Both the RPC check and the repository unique index reject duplicates.
do $$
begin
  begin
    perform public.admin_activate_license(current_setting('test.client_id')::uuid, 30);
    raise exception 'expected duplicate activation to fail';
  exception when unique_violation then null;
  end;
end;
$$;

-- A current active license extends from its existing expiration.
do $$
declare
  v_license_id uuid;
  v_old_expiry timestamptz;
  v_new_expiry timestamptz;
begin
  select id, expires_at into strict v_license_id, v_old_expiry
  from public.licenses
  where user_id = current_setting('test.client_id')::uuid
    and status = 'active';

  perform public.admin_renew_license(v_license_id, 10);

  select expires_at into strict v_new_expiry
  from public.licenses where id = v_license_id;

  if v_new_expiry <> v_old_expiry + interval '10 days' then
    raise exception 'active renewal did not extend existing expiration';
  end if;

  if not exists (
    select 1 from public.admin_license_audit
    where license_id = v_license_id
      and operation = 'renew'
      and previous_values ->> 'expires_at' is not null
      and new_values ->> 'expires_at' is not null
  ) then
    raise exception 'renewal audit record is incomplete';
  end if;
end;
$$;

-- A stored active row whose expiration elapsed is preserved as history, normalized
-- to the valid 'expired' status, audited, and replaced by exactly one active row.
do $$
declare
  v_old_license_id uuid;
  v_new_license_id uuid;
begin
  select id into strict v_old_license_id
  from public.licenses
  where user_id = current_setting('test.client_id')::uuid
    and status = 'active';

  update public.licenses
  set starts_at = now() - interval '40 days',
      expires_at = now() - interval '10 days'
  where id = v_old_license_id;

  select (public.admin_activate_license(current_setting('test.client_id')::uuid, 30)).id
  into strict v_new_license_id;

  if v_new_license_id = v_old_license_id then
    raise exception 'activation reused the elapsed historical license';
  end if;

  if (select count(*) from public.licenses
      where user_id = current_setting('test.client_id')::uuid and status = 'active') <> 1 then
    raise exception 'activation did not preserve exactly one stored active row';
  end if;

  if not exists (
    select 1 from public.licenses
    where id = v_old_license_id and status = 'expired'
  ) then
    raise exception 'elapsed active license was not preserved as expired history';
  end if;

  if not exists (
    select 1 from public.admin_license_audit
    where license_id = v_old_license_id
      and operation = 'expire'
      and previous_values ->> 'status' = 'active'
      and new_values ->> 'status' = 'expired'
  ) then
    raise exception 'automatic expiration audit record is incomplete';
  end if;

  if not exists (
    select 1 from public.admin_license_audit
    where license_id = v_new_license_id
      and operation = 'activate'
      and previous_values is null
      and new_values ->> 'status' = 'active'
  ) then
    raise exception 'replacement activation audit record is incomplete';
  end if;
end;
$$;

-- Convert the replacement fixture to revoked so an expired fixture can be renewed.
update public.licenses
set status = 'revoked'
where user_id = current_setting('test.client_id')::uuid
  and status = 'active';

-- An expired row renews from now and becomes effective for getActiveLicense().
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
  ) returning id into v_license_id;

  perform public.admin_renew_license(v_license_id, 15);

  select expires_at into strict v_expiry
  from public.licenses where id = v_license_id and status = 'active';

  if v_expiry < now() + interval '14 days 23 hours' then
    raise exception 'expired renewal did not use current time as its base';
  end if;
end;
$$;

-- Revocation changes status, records audit, and reports no remaining access.
do $$
declare
  v_license_id uuid;
  v_remaining bigint;
begin
  select id into strict v_license_id
  from public.licenses
  where user_id = current_setting('test.client_id')::uuid
    and status = 'active';

  select r.remaining_active_licenses into strict v_remaining
  from public.admin_revoke_license(v_license_id) r;

  if v_remaining <> 0 then
    raise exception 'revocation reported unexpected remaining access';
  end if;

  if not exists (
    select 1 from public.licenses where id = v_license_id and status = 'revoked'
  ) then
    raise exception 'license was not revoked';
  end if;

  if not exists (
    select 1 from public.admin_license_audit
    where license_id = v_license_id
      and operation = 'revoke'
      and previous_values ->> 'status' = 'active'
      and new_values ->> 'status' = 'revoked'
  ) then
    raise exception 'revocation audit record is incomplete';
  end if;
end;
$$;

-- Revoked and non-expiring licenses cannot be renewed.
do $$
declare
  v_revoked_id uuid;
  v_non_expiring_id uuid;
begin
  select id into strict v_revoked_id
  from public.licenses
  where user_id = current_setting('test.client_id')::uuid
    and status = 'revoked'
  order by updated_at desc
  limit 1;

  begin
    perform public.admin_renew_license(v_revoked_id, 30);
    raise exception 'expected revoked renewal to fail';
  exception when invalid_parameter_value then null;
  end;

  insert into public.licenses (user_id, status, starts_at, expires_at)
  values (current_setting('test.client_id')::uuid, 'active', now(), null)
  returning id into v_non_expiring_id;

  begin
    perform public.admin_renew_license(v_non_expiring_id, 30);
    raise exception 'expected non-expiring renewal to fail';
  exception when invalid_parameter_value then null;
  end;
end;
$$;

-- Failed mutations are atomic: no audit row survives a rejected duplicate.
do $$
declare
  v_before bigint;
  v_after bigint;
begin
  select count(*) into v_before
  from public.admin_license_audit
  where client_user_id = current_setting('test.client_id')::uuid
    and operation = 'activate';

  begin
    perform public.admin_activate_license(current_setting('test.client_id')::uuid, 30);
  exception when unique_violation then null;
  end;

  select count(*) into v_after
  from public.admin_license_audit
  where client_user_id = current_setting('test.client_id')::uuid
    and operation = 'activate';

  if v_after <> v_before then
    raise exception 'failed activation left an audit record';
  end if;
end;
$$;

rollback;
