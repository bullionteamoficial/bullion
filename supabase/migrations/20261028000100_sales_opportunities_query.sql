-- Complete admin-only CRM query. Filtering, ordering, counting and pagination
-- happen in Postgres over the full opportunity set, never over a page subset.
create or replace function public.admin_sales_opportunities(
  p_search text default null,
  p_stage text default 'all',
  p_request text default 'all',
  p_order text default 'newest',
  p_page integer default 1,
  p_page_size integer default 25
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_result jsonb;
begin
  perform public.require_admin_uid();

  if coalesce(p_stage, 'all') not in ('all','nuevo','contactado','interesado','cerrado','descartado')
    or coalesce(p_request, 'all') not in ('all','pending','approved','rejected','none')
    or coalesce(p_order, 'newest') not in ('newest','oldest','followup')
    or coalesce(p_page, 1) < 1
    or coalesce(p_page_size, 25) < 1
    or coalesce(p_page_size, 25) > 100
    or char_length(coalesce(p_search, '')) > 120 then
    raise exception 'invalid opportunity query' using errcode = '22023';
  end if;

  with opportunities as (
    select
      u.id as user_id,
      u.email::text as email,
      u.created_at as registered_at,
      coalesce(s.stage, 'nuevo') as stage,
      coalesce(s.note, '') as note,
      s.follow_up_on,
      s.last_contact_at,
      r.status as request_status,
      coalesce(r.requested_networks, '{}'::text[]) as networks,
      coalesce(r.requested_powers, '{}'::integer[]) as powers,
      p.whatsapp_e164,
      coalesce(p.whatsapp_consent, false) as whatsapp_consent,
      lc.last_contact_channel
    from auth.users u
    left join public.sales_lead_pipeline s on s.user_id = u.id
    left join lateral (
      select ar.status, ar.requested_networks, ar.requested_powers
      from public.access_requests ar
      where ar.user_id = u.id
      order by ar.created_at desc
      limit 1
    ) r on true
    left join public.user_contact_preferences p on p.user_id = u.id
    left join lateral (
      select a.details->>'channel' as last_contact_channel
      from public.admin_config_audit a
      where a.client_user_id = u.id and a.action = 'lead_contact_logged'
      order by a.occurred_at desc
      limit 1
    ) lc on true
    where not exists (
      select 1 from public.licenses l where l.user_id = u.id
    )
  ),
  filtered as (
    select o.*
    from opportunities o
    where (nullif(btrim(coalesce(p_search, '')), '') is null or o.email ilike '%' || btrim(p_search) || '%')
      and (p_stage = 'all' or o.stage = p_stage)
      and (p_request = 'all' or (p_request = 'none' and o.request_status is null) or o.request_status = p_request)
  ),
  paged as (
    select f.*
    from filtered f
    order by
      case when p_order = 'oldest' then f.registered_at end asc,
      case when p_order = 'followup' then f.follow_up_on end asc nulls last,
      case when p_order = 'newest' then f.registered_at end desc,
      f.user_id
    limit p_page_size
    offset ((p_page - 1)::bigint * p_page_size)
  )
  select jsonb_build_object(
    'rows', coalesce((select jsonb_agg(to_jsonb(pg)) from paged pg), '[]'::jsonb),
    'total_filtered', (select count(*) from filtered),
    'new_count', (select count(*) from opportunities where stage = 'nuevo' and last_contact_at is null),
    'following_count', (select count(*) from opportunities where stage in ('contactado','interesado')),
    'due_count', (select count(*) from opportunities where follow_up_on is not null and follow_up_on <= current_date)
  ) into v_result;

  return v_result;
end;
$$;

revoke all on function public.admin_sales_opportunities(text,text,text,text,integer,integer) from public, anon, authenticated;
grant execute on function public.admin_sales_opportunities(text,text,text,text,integer,integer) to authenticated;
