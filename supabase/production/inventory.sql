-- BULLION Production inventory. Strictly read-only: SELECT statements only.
-- Output is saved as evidence before and after the migration.

\echo '== counts'
select
  (select count(*) from auth.users) as auth_users,
  (select count(*) from public.profiles) as profiles,
  (select count(*) from public.licenses) as licenses,
  (select count(*) from public.licenses where status = 'active' and starts_at <= now() and (expires_at is null or expires_at > now())) as effective_active_licenses;

\echo '== columns of profiles and licenses'
select c.relname as table_name, a.attnum, a.attname, format_type(a.atttypid, a.atttypmod) as type, a.attnotnull as not_null,
       pg_get_expr(d.adbin, d.adrelid) as default_expr
from pg_class c
join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
left join pg_attrdef d on d.adrelid = c.oid and d.adnum = a.attnum
where c.relname in ('profiles', 'licenses')
order by c.relname, a.attnum;

\echo '== tables in public with RLS flag'
select c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
where c.relkind = 'r'
order by 1;

\echo '== constraints and indexes on licenses/profiles'
select conrelid::regclass::text as table_name, conname, pg_get_constraintdef(oid) as definition
from pg_constraint
where conrelid in ('public.profiles'::regclass, 'public.licenses'::regclass)
order by 1, 2;
select tablename, indexname, indexdef
from pg_indexes
where schemaname = 'public' and tablename in ('profiles', 'licenses')
order by 1, 2;

\echo '== policies'
select tablename, policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public'
order by 1, 2;

\echo '== triggers (public tables and auth.users)'
select tgrelid::regclass::text as table_name, tgname, pg_get_triggerdef(oid) as definition
from pg_trigger
where not tgisinternal
  and tgrelid in ('public.profiles'::regclass, 'public.licenses'::regclass, 'auth.users'::regclass)
order by 1, 2;

\echo '== table privileges for anon / authenticated on public tables'
select c.relname as table_name,
       has_table_privilege('anon', c.oid, 'select,insert,update,delete,truncate,references,trigger') as anon_any,
       has_table_privilege('authenticated', c.oid, 'select') as auth_select,
       has_table_privilege('authenticated', c.oid, 'insert,update,delete,truncate,references,trigger') as auth_write
from pg_class c
join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
where c.relkind = 'r'
order by 1;

\echo '== public functions (signature, md5 of definition, execute rights)'
select p.oid::regprocedure::text as signature,
       md5(pg_get_functiondef(p.oid)) as definition_md5,
       p.prosecdef as security_definer,
       p.proconfig as config,
       has_function_privilege('anon', p.oid, 'execute') as anon_exec,
       has_function_privilege('authenticated', p.oid, 'execute') as auth_exec
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.prokind = 'f'
  and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
order by 1;
