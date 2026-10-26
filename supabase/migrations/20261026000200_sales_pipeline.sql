-- Admin-only sales follow-up for registered BULLION users.
-- Security consistent with admin_control_center: RLS, no API table grants,
-- and RPCs which enforce require_admin_uid().
create table if not exists public.sales_lead_pipeline (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stage text not null default 'nuevo'
    check (stage in ('nuevo','contactado','interesado','cerrado','descartado')),
  note text not null default '' check (char_length(note) <= 500),
  follow_up_on date,
  last_contact_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);
alter table public.sales_lead_pipeline enable row level security;
revoke all privileges on table public.sales_lead_pipeline from public, anon, authenticated;
grant select, insert, update on public.sales_lead_pipeline to service_role;
create index if not exists sales_leads_follow_up_idx on public.sales_lead_pipeline(follow_up_on) where follow_up_on is not null;

create or replace function public.admin_get_sales_leads(p_user_ids uuid[])
returns table(user_id uuid, stage text, note text, follow_up_on date, last_contact_at timestamptz, updated_at timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.require_admin_uid();
  if cardinality(p_user_ids) > 50 then raise exception 'too many ids' using errcode='22023'; end if;
  return query select s.user_id, s.stage, s.note, s.follow_up_on, s.last_contact_at, s.updated_at
    from public.sales_lead_pipeline s where s.user_id = any(p_user_ids);
end;
$$;

create or replace function public.admin_set_sales_lead(
  p_user_id uuid, p_stage text, p_note text, p_follow_up_on date
)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_actor uuid;
begin
  v_actor := public.require_admin_uid();
  if p_user_id is null or p_stage not in ('nuevo','contactado','interesado','cerrado','descartado')
    or char_length(coalesce(p_note,'')) > 500 then
    raise exception 'invalid lead details' using errcode='22023';
  end if;
  insert into public.sales_lead_pipeline
    (user_id, stage, note, follow_up_on, last_contact_at, updated_by)
  values (p_user_id, p_stage, coalesce(p_note,''), p_follow_up_on,
          case when p_stage = 'contactado' then now() else null end, v_actor)
  on conflict (user_id) do update set
    stage = excluded.stage,
    note = excluded.note,
    follow_up_on = excluded.follow_up_on,
    last_contact_at = case when excluded.stage = 'contactado' and public.sales_lead_pipeline.stage <> 'contactado'
      then now() else public.sales_lead_pipeline.last_contact_at end,
    updated_by = v_actor,
    updated_at = now();
  insert into public.admin_config_audit(actor_user_id,client_user_id,action,details)
  values(v_actor,p_user_id,'sales_lead_update',jsonb_build_object('stage',p_stage,'follow_up_on',p_follow_up_on));
end;
$$;

revoke all on function public.admin_get_sales_leads(uuid[]) from public, anon, authenticated;
revoke all on function public.admin_set_sales_lead(uuid,text,text,date) from public, anon, authenticated;
grant execute on function public.admin_get_sales_leads(uuid[]) to authenticated;
grant execute on function public.admin_set_sales_lead(uuid,text,text,date) to authenticated;
