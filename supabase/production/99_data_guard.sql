-- BULLION Production upgrade, final step: prove existing data is untouched, then report which
-- functions were created, replaced with a different definition, or left identical.
-- Any mismatch raises, which rolls back the entire bundle (or the dry-run).

do $$
declare
  v_pre record;
  v_now_profiles_digest text;
  v_now_roles_digest text;
  v_now_licenses_digest text;
  v_missing text;
begin
  select * into v_pre from bullion_pre_snapshot;

  select coalesce(md5(string_agg((to_jsonb(p) - 'role')::text, '|' order by p.id)), ''),
         coalesce(md5(string_agg(p.id::text || ':' || coalesce(to_jsonb(p) ->> 'role', ''), '|' order by p.id)), '')
    into v_now_profiles_digest, v_now_roles_digest
  from public.profiles p;

  select coalesce(md5(string_agg((to_jsonb(l) - 'plan')::text, '|' order by l.id)), '')
    into v_now_licenses_digest
  from public.licenses l;

  if (select count(*) from public.profiles) <> v_pre.profiles_count
     or v_now_profiles_digest <> v_pre.profiles_digest then
    raise exception 'data guard: public.profiles rows changed during the migration' using errcode = 'P0001';
  end if;
  if v_pre.had_role and v_now_roles_digest <> v_pre.roles_digest then
    raise exception 'data guard: profile roles changed during the migration' using errcode = 'P0001';
  end if;
  if (select count(*) from public.licenses) <> v_pre.licenses_count
     or v_now_licenses_digest <> v_pre.licenses_digest then
    raise exception 'data guard: public.licenses rows changed during the migration' using errcode = 'P0001';
  end if;

  select string_agg(f.signature, ', ') into v_missing
  from bullion_pre_functions f
  where to_regprocedure(f.signature) is null;
  if v_missing is not null then
    raise exception 'data guard: functions disappeared: %', v_missing using errcode = 'P0001';
  end if;
end
$$;

select
  case
    when f.signature is null then 'new'
    when f.definition_md5 = md5(pg_get_functiondef(p.oid)) then 'unchanged'
    else 'replaced (definition changed)'
  end as function_status,
  p.oid::regprocedure::text as signature
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
left join bullion_pre_functions f on f.signature = p.oid::regprocedure::text
where n.nspname = 'public'
  and p.prokind = 'f'
  and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
  and (f.signature is null or f.definition_md5 <> md5(pg_get_functiondef(p.oid)) or p.proname like 'admin\_%' or p.proname = 'is_admin')
order by 1, 2;

select 'data guard passed: profiles and licenses rows are identical to the pre-migration snapshot' as result;
