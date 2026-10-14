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
  total_filtered bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  with raw_params as (
    select
      greatest(coalesce(p_page, 1)::bigint, 1::bigint) as requested_page,
      least(greatest(coalesce(p_page_size, 25), 1), 100)::bigint as page_size,
      nullif(lower(trim(coalesce(p_search, ''))), '') as search,
      case lower(trim(coalesce(p_status, 'all')))
        when 'active' then 'active'
        when 'expired' then 'expired'
        when 'future' then 'future'
        when 'revoked' then 'revoked'
        when 'none' then 'none'
        else 'all'
      end as status
  ),
  params as (
    select
      least(requested_page, 9223372036854775807::bigint / page_size) as page,
      page_size,
      search,
      status
    from raw_params
  ),
  license_facts as (
    select
      l.user_id,
      bool_or(
        l.status = 'active'
        and l.starts_at <= now()
        and (l.expires_at is null or l.expires_at > now())
      ) as has_active,
      bool_or(l.status = 'active' and l.starts_at > now()) as has_future,
      bool_or(
        l.status = 'active'
        and l.starts_at <= now()
        and l.expires_at is not null
        and l.expires_at <= now()
      ) as has_expired,
      bool_or(l.status <> 'active') as has_revoked,
      (array_agg(l.expires_at order by l.expires_at asc nulls last) filter (where l.status = 'active' and l.starts_at <= now() and (l.expires_at is null or l.expires_at > now())))[1] as active_expires_at,
      (array_agg(l.expires_at order by l.starts_at asc, l.expires_at asc nulls last) filter (where l.status = 'active' and l.starts_at > now()))[1] as future_expires_at,
      (array_agg(l.expires_at order by l.expires_at desc nulls last) filter (where l.status = 'active' and l.starts_at <= now() and l.expires_at is not null and l.expires_at <= now()))[1] as expired_expires_at
    from public.licenses l
    group by l.user_id
  ),
  classified as (
    select
      u.id as user_id,
      u.email::text as email,
      u.created_at as registered_at,
      case
        when coalesce(lf.has_active, false) then 'active'
        when coalesce(lf.has_future, false) then 'future'
        when coalesce(lf.has_expired, false) then 'expired'
        when coalesce(lf.has_revoked, false) then 'revoked'
        else 'none'
      end as license_status,
      case
        when coalesce(lf.has_active, false) then lf.active_expires_at
        when coalesce(lf.has_future, false) then lf.future_expires_at
        when coalesce(lf.has_expired, false) then lf.expired_expires_at
        else null
      end as expires_at
    from auth.users u
    left join license_facts lf on lf.user_id = u.id
    where public.is_admin()
  ),
  filtered as (
    select c.*
    from classified c
    cross join params p
    where (p.search is null or c.email ilike '%' || p.search || '%')
      and (p.status = 'all' or c.license_status = p.status)
  ),
  counted as (
    select f.*, count(*) over ()::bigint as total_filtered
    from filtered f
  )
  select c.user_id, c.email, c.registered_at, c.license_status, c.expires_at, c.total_filtered
  from counted c
  order by c.registered_at desc, c.user_id desc
  offset (
    select (p.page - 1) * p.page_size
    from params p
  )
  limit (
    select p.page_size
    from params p
  );
$$;

create or replace function public.admin_license_metrics()
returns table (
  total_clients bigint,
  active_licenses bigint,
  expired_licenses bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  with license_facts as (
    select
      l.user_id,
      bool_or(
        l.status = 'active'
        and l.starts_at <= now()
        and (l.expires_at is null or l.expires_at > now())
      ) as has_active,
      bool_or(l.status = 'active' and l.starts_at > now()) as has_future,
      bool_or(
        l.status = 'active'
        and l.starts_at <= now()
        and l.expires_at is not null
        and l.expires_at <= now()
      ) as has_expired,
      bool_or(l.status <> 'active') as has_revoked
    from public.licenses l
    group by l.user_id
  ),
  classified as (
    select
      u.id,
      case
        when coalesce(lf.has_active, false) then 'active'
        when coalesce(lf.has_future, false) then 'future'
        when coalesce(lf.has_expired, false) then 'expired'
        when coalesce(lf.has_revoked, false) then 'revoked'
        else 'none'
      end as license_status
    from auth.users u
    left join license_facts lf on lf.user_id = u.id
    where public.is_admin()
  )
  select
    count(*)::bigint,
    count(*) filter (where license_status = 'active')::bigint,
    count(*) filter (where license_status = 'expired')::bigint
  from classified;
$$;

revoke all on function public.admin_license_overview(text, text, integer, integer) from public;
revoke all on function public.admin_license_overview(text, text, integer, integer) from anon;
grant execute on function public.admin_license_overview(text, text, integer, integer) to authenticated;
revoke all on function public.admin_license_metrics() from public;
revoke all on function public.admin_license_metrics() from anon;
grant execute on function public.admin_license_metrics() to authenticated;
