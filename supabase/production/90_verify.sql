-- BULLION Production upgrade: read-only structural verification.
-- Runs at the end of the bundle (so a failure rolls everything back) and on its own as the
-- post-migration "verify" mode. Depends on no temp tables.

do $$
declare
  v_problems text[] := '{}';
  v_item text;
  v_oid regprocedure;
  v_api text[] := array[
    'public.is_admin()',
    'public.admin_license_overview(text, text, integer, integer)',
    'public.admin_license_metrics()',
    'public.admin_activate_license(uuid, integer)',
    'public.admin_renew_license(uuid, integer)',
    'public.admin_revoke_license(uuid)',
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
  ];
  v_internal text[] := array[
    'public.require_admin_uid()',
    'public.normalize_networks(text[])',
    'public.normalize_powers(integer[])',
    'public.client_access_state(uuid)'
  ];
begin
  if not exists (
    select 1 from pg_attribute
    where attrelid = 'public.licenses'::regclass and attname = 'plan' and attnum > 0 and not attisdropped
  ) then
    v_problems := v_problems || 'licenses.plan is missing';
  end if;
  if not exists (
    select 1 from pg_attribute
    where attrelid = 'public.profiles'::regclass and attname = 'role' and attnum > 0 and not attisdropped
  ) then
    v_problems := v_problems || 'profiles.role is missing';
  end if;

  foreach v_item in array array[
    'profiles', 'licenses', 'access_requests', 'client_entitlements', 'admin_license_audit', 'admin_config_audit'
  ] loop
    if to_regclass('public.' || v_item) is null then
      v_problems := v_problems || ('public.' || v_item || ' is missing');
    elsif not exists (select 1 from pg_class where oid = ('public.' || v_item)::regclass and relrowsecurity) then
      v_problems := v_problems || ('RLS is not enabled on public.' || v_item);
    end if;
  end loop;

  if cardinality(v_problems) > 0 then
    raise exception 'Production verification failed: %', array_to_string(v_problems, '; ') using errcode = 'P0001';
  end if;

  foreach v_item in array array['access_requests', 'client_entitlements', 'admin_license_audit', 'admin_config_audit'] loop
    if exists (
      select 1 from pg_policies where schemaname = 'public' and tablename = v_item
    ) then
      v_problems := v_problems || ('unexpected policy on public.' || v_item);
    end if;
    if has_table_privilege('anon', 'public.' || v_item, 'select,insert,update,delete,truncate,references,trigger')
       or has_table_privilege('authenticated', 'public.' || v_item, 'select,insert,update,delete,truncate,references,trigger') then
      v_problems := v_problems || ('anon/authenticated hold privileges on public.' || v_item);
    end if;
  end loop;

  if has_table_privilege('anon', 'public.profiles', 'select,insert,update,delete,truncate,references,trigger')
     or has_table_privilege('anon', 'public.licenses', 'select,insert,update,delete,truncate,references,trigger') then
    v_problems := v_problems || 'anon holds privileges on profiles/licenses';
  end if;
  if not has_table_privilege('authenticated', 'public.profiles', 'select')
     or not has_table_privilege('authenticated', 'public.licenses', 'select') then
    v_problems := v_problems || 'authenticated lost select on profiles/licenses';
  end if;
  if has_table_privilege('authenticated', 'public.profiles', 'insert,update,delete,truncate,references,trigger')
     or has_table_privilege('authenticated', 'public.licenses', 'insert,update,delete,truncate,references,trigger') then
    v_problems := v_problems || 'authenticated can write profiles/licenses directly';
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles' and policyname = 'profiles_select_own')
     or not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'licenses' and policyname = 'licenses_select_own') then
    v_problems := v_problems || 'original own-row select policies are missing';
  end if;

  foreach v_item in array v_api loop
    v_oid := to_regprocedure(v_item);
    if v_oid is null then
      v_problems := v_problems || ('function ' || v_item || ' is missing');
    else
      if has_function_privilege('anon', v_oid, 'execute') then
        v_problems := v_problems || ('anon can execute ' || v_item);
      end if;
      if not has_function_privilege('authenticated', v_oid, 'execute') then
        v_problems := v_problems || ('authenticated cannot execute ' || v_item);
      end if;
    end if;
  end loop;

  foreach v_item in array v_internal loop
    v_oid := to_regprocedure(v_item);
    if v_oid is null then
      v_problems := v_problems || ('function ' || v_item || ' is missing');
    elsif has_function_privilege('anon', v_oid, 'execute') or has_function_privilege('authenticated', v_oid, 'execute') then
      v_problems := v_problems || ('API roles can execute internal helper ' || v_item);
    end if;
  end loop;

  if cardinality(v_problems) > 0 then
    raise exception 'Production verification failed: %', array_to_string(v_problems, '; ') using errcode = 'P0001';
  end if;
end
$$;

select
  (select count(*) from public.profiles) as profiles,
  (select count(*) from public.licenses) as licenses,
  (select count(*) from public.access_requests) as access_requests,
  (select count(*) from public.client_entitlements) as client_entitlements,
  (select count(*) from public.admin_license_audit) as admin_license_audit,
  (select count(*) from public.admin_config_audit) as admin_config_audit,
  'structure verified' as result;
