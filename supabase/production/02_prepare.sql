-- BULLION Production upgrade, step 2: transaction-local snapshots and the only change to
-- existing tables (additive licenses.plan). Must run inside the same transaction as the rest
-- of the bundle (psql --single-transaction); the temp tables vanish on commit or rollback.

create temp table bullion_pre_snapshot on commit drop as
select
  (select count(*) from public.profiles) as profiles_count,
  (select coalesce(md5(string_agg((to_jsonb(p) - 'role')::text, '|' order by p.id)), '') from public.profiles p) as profiles_digest,
  exists (
    select 1 from pg_attribute
    where attrelid = 'public.profiles'::regclass and attname = 'role' and attnum > 0 and not attisdropped
  ) as had_role,
  (select coalesce(md5(string_agg(p.id::text || ':' || coalesce(to_jsonb(p) ->> 'role', ''), '|' order by p.id)), '') from public.profiles p) as roles_digest,
  (select count(*) from public.licenses) as licenses_count,
  (select coalesce(md5(string_agg((to_jsonb(l) - 'plan')::text, '|' order by l.id)), '') from public.licenses l) as licenses_digest;

create temp table bullion_pre_functions on commit drop as
select p.oid::regprocedure::text as signature, md5(pg_get_functiondef(p.oid)) as definition_md5
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.prokind = 'f'
  and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e');

alter table public.licenses
  add column if not exists plan text not null default 'standard';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'licenses_plan_check' and conrelid = 'public.licenses'::regclass
  ) then
    alter table public.licenses
      add constraint licenses_plan_check check (plan in ('standard', 'pro', 'enterprise'));
  end if;
end
$$;
