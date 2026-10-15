-- BULLION Production: post-commit rollback of the ADDITIVE objects only.
--
-- Use only if the migration committed and must be undone. It never touches profiles or licenses
-- rows. It refuses to run when the new tables contain data or any license uses a plan other than
-- 'standard', so no client data can be lost by it. Run with: psql --single-transaction -f this file.
--
-- Functions that existed before the migration (is_admin, admin_license_overview, ...) may have been
-- replaced with the repository definitions; restore them from the pre-functions.sql saved by the
-- backup step. Table privileges tightened by the migration are intentionally left tightened.

do $$
declare
  v_found text;
begin
  if to_regclass('public.access_requests') is not null and exists (select 1 from public.access_requests) then
    v_found := coalesce(v_found || ', ', '') || 'access_requests';
  end if;
  if to_regclass('public.client_entitlements') is not null and exists (select 1 from public.client_entitlements) then
    v_found := coalesce(v_found || ', ', '') || 'client_entitlements';
  end if;
  if to_regclass('public.admin_license_audit') is not null and exists (select 1 from public.admin_license_audit) then
    v_found := coalesce(v_found || ', ', '') || 'admin_license_audit';
  end if;
  if to_regclass('public.admin_config_audit') is not null and exists (select 1 from public.admin_config_audit) then
    v_found := coalesce(v_found || ', ', '') || 'admin_config_audit';
  end if;
  if v_found is not null then
    raise exception 'rollback refused: tables already contain data (%). Export them first.', v_found using errcode = 'P0001';
  end if;

  if exists (
    select 1 from pg_attribute
    where attrelid = 'public.licenses'::regclass and attname = 'plan' and attnum > 0 and not attisdropped
  ) and exists (select 1 from public.licenses where plan <> 'standard') then
    raise exception 'rollback refused: some licenses use a plan other than standard' using errcode = 'P0001';
  end if;
end
$$;

drop function if exists public.get_my_access();
drop function if exists public.request_plan_access(text[], integer[], text);
drop function if exists public.admin_review_request(uuid, text, text, boolean, boolean, integer);
drop function if exists public.admin_set_client_dashboard(uuid, numeric, integer, boolean, text, boolean, boolean, boolean);
drop function if exists public.admin_set_client_powers(uuid, integer[], timestamptz);
drop function if exists public.admin_set_client_networks(uuid, text[]);
drop function if exists public.admin_client_history(uuid, integer);
drop function if exists public.admin_control_metrics();
drop function if exists public.admin_upcoming_expirations(text, integer);
drop function if exists public.admin_list_requests(text, integer, integer);
drop function if exists public.admin_client_requests(uuid);
drop function if exists public.admin_client_licenses(uuid);
drop function if exists public.admin_get_client(uuid);
drop function if exists public.admin_client_summary(uuid[]);
drop function if exists public.client_access_state(uuid);
drop function if exists public.normalize_powers(integer[]);
drop function if exists public.normalize_networks(text[]);
drop function if exists public.require_admin_uid();

drop function if exists public.admin_activate_license(uuid, integer);
drop function if exists public.admin_renew_license(uuid, integer);
drop function if exists public.admin_revoke_license(uuid);

drop table if exists public.admin_config_audit;
drop table if exists public.admin_license_audit;
drop table if exists public.client_entitlements;
drop table if exists public.access_requests;

alter table public.licenses drop constraint if exists licenses_plan_check;
alter table public.licenses drop column if exists plan;

select 'additive rollback complete' as result;
