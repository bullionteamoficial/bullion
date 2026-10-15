-- BULLION Production upgrade, step 1: read-only compatibility checks.
-- Fails closed: any unexpected state aborts the whole run before anything is changed.
-- Never run this bundle against DEV (DEV already has the new tables, so it would abort anyway).

do $$
declare
  v_problems text[] := '{}';
  v_missing text;
  v_item text;
begin
  if to_regclass('public.profiles') is null then
    v_problems := v_problems || 'public.profiles is missing';
  end if;
  if to_regclass('public.licenses') is null then
    v_problems := v_problems || 'public.licenses is missing';
  end if;
  if to_regclass('auth.users') is null or to_regprocedure('auth.uid()') is null then
    v_problems := v_problems || 'auth.users / auth.uid() are missing';
  end if;
  if cardinality(v_problems) > 0 then
    raise exception 'Production check failed: %', array_to_string(v_problems, '; ') using errcode = 'P0001';
  end if;

  select string_agg(c, ', ') into v_missing
  from unnest(array[
    'profiles.id', 'profiles.created_at', 'profiles.updated_at',
    'licenses.id', 'licenses.user_id', 'licenses.status', 'licenses.starts_at',
    'licenses.expires_at', 'licenses.created_at', 'licenses.updated_at'
  ]) as c
  where not exists (
    select 1
    from pg_attribute a
    where a.attrelid = ('public.' || split_part(c, '.', 1))::regclass
      and a.attname = split_part(c, '.', 2)
      and a.attnum > 0
      and not a.attisdropped
  );
  if v_missing is not null then
    v_problems := v_problems || ('missing columns: ' || v_missing);
  end if;

  foreach v_item in array array['anon', 'authenticated'] loop
    if not exists (select 1 from pg_roles where rolname = v_item) then
      v_problems := v_problems || ('role ' || v_item || ' is missing');
    end if;
  end loop;

  foreach v_item in array array[
    'access_requests', 'client_entitlements', 'admin_license_audit', 'admin_config_audit'
  ] loop
    if to_regclass('public.' || v_item) is not null then
      v_problems := v_problems || ('public.' || v_item || ' already exists (expected to be absent in Production)');
    end if;
  end loop;

  if not exists (select 1 from pg_class where oid = 'public.profiles'::regclass and relrowsecurity) then
    v_problems := v_problems || 'RLS is not enabled on public.profiles';
  end if;
  if not exists (select 1 from pg_class where oid = 'public.licenses'::regclass and relrowsecurity) then
    v_problems := v_problems || 'RLS is not enabled on public.licenses';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles' and policyname = 'profiles_select_own'
  ) then
    v_problems := v_problems || 'policy profiles_select_own is missing';
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'licenses' and policyname = 'licenses_select_own'
  ) then
    v_problems := v_problems || 'policy licenses_select_own is missing';
  end if;

  if to_regprocedure('public.set_updated_at()') is null then
    v_problems := v_problems || 'function public.set_updated_at() is missing';
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.profiles'::regclass and tgname = 'profiles_set_updated_at' and not tgisinternal
  ) then
    v_problems := v_problems || 'trigger profiles_set_updated_at is missing';
  end if;
  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.licenses'::regclass and tgname = 'licenses_set_updated_at' and not tgisinternal
  ) then
    v_problems := v_problems || 'trigger licenses_set_updated_at is missing';
  end if;
  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'auth.users'::regclass and tgname = 'on_auth_user_created' and not tgisinternal
  ) then
    v_problems := v_problems || 'trigger on_auth_user_created on auth.users is missing';
  end if;

  -- The admin RPCs rely on 'expired' being a legal stored status.
  if not exists (
    select 1
    from pg_constraint c
    where c.conrelid = 'public.licenses'::regclass
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) like '%status%'
      and pg_get_constraintdef(c.oid) like '%''active''%'
      and pg_get_constraintdef(c.oid) like '%''expired''%'
      and pg_get_constraintdef(c.oid) like '%''revoked''%'
  ) then
    v_problems := v_problems || 'licenses status check does not allow active/expired/revoked';
  end if;

  -- The RPCs rely on this partial unique index as the final guard against duplicate active rows.
  if not exists (
    select 1
    from pg_index i
    where i.indrelid = 'public.licenses'::regclass
      and i.indisunique
      and i.indpred is not null
      and i.indnatts = 1
      and (select a.attname from pg_attribute a where a.attrelid = i.indrelid and a.attnum = i.indkey[0]) = 'user_id'
      and pg_get_expr(i.indpred, i.indrelid) like '%active%'
  ) then
    v_problems := v_problems || 'unique partial index (user_id) where status = active is missing on licenses';
  end if;

  if cardinality(v_problems) > 0 then
    raise exception 'Production check failed: %', array_to_string(v_problems, '; ') using errcode = 'P0001';
  end if;
end
$$;

select 'checks passed' as result;
