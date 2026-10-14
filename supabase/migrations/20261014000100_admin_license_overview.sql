create or replace function public.admin_license_overview(
  p_search text default null,
  p_status text default 'all',
  p_page integer default 1,
  p_page_size integer default 25
)
returns table (
  user_id uuid,
  email text,
  registered_at timestamptz,
  license_status text,
  expires_at timestamptz,
  total_clients bigint,
  active_licenses bigint,
  expired_licenses bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  with authorized as (
    select public.is_admin() as allowed
  ),
  bounded as (
    select
      greatest(coalesce(p_page, 1), 1) as page,
      least(greatest(coalesce(p_page_size, 25), 1), 100) as page_size,
      nullif(lower(trim(coalesce(p_search, ''))), '') as search,
      lower(coalesce(p_status, 'all')) as status
  ),
  latest_license as (
    select distinct on (l.user_id)
      l.user_id,
      l.status,
      l.starts_at,
      l.expires_at,
      l.created_at
    from public.licenses l
    order by l.user_id, l.created_at desc
  ),
  classified as (
    select
      u.id as user_id,
      u.email::text as email,
      u.created_at as registered_at,
      case
        when ll.user_id is null then 'none'
        when ll.status <> 'active' then 'revoked'
        when ll.starts_at > now() then 'future'
        when ll.expires_at is not null and ll.expires_at <= now() then 'expired'
        else 'active'
      end as license_status,
      ll.expires_at
    from auth.users u
    left join latest_license ll on ll.user_id = u.id
    cross join authorized a
    where a.allowed
  ),
  filtered as (
    select c.*
    from classified c
    cross join bounded b
    where (b.search is null or c.email ilike '%' || b.search || '%')
      and (b.status = 'all' or c.license_status = b.status)
  ),
  metrics as (
    select
      count(*)::bigint as total_clients,
      count(*) filter (where license_status = 'active')::bigint as active_licenses,
      count(*) filter (where license_status = 'expired')::bigint as expired_licenses
    from filtered
  )
  select
    f.user_id,
    f.email,
    f.registered_at,
    f.license_status,
    f.expires_at,
    m.total_clients,
    m.active_licenses,
    m.expired_licenses
  from filtered f
  cross join metrics m
  cross join bounded b
  order by f.registered_at desc
  offset ((b.page - 1) * b.page_size)
  limit b.page_size;
$$;

revoke all on function public.admin_license_overview(text, text, integer, integer) from public;
revoke all on function public.admin_license_overview(text, text, integer, integer) from anon;
grant execute on function public.admin_license_overview(text, text, integer, integer) to authenticated;
