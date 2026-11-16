-- Paid add-ons for active licenses. This migration keeps the original checkout
-- ledgers and scanners, and extends their trusted RPC boundary to distinguish
-- a first license from a one-item upgrade by the server-only pricing version.

create or replace function public.checkout_create_bep20_order(
  p_user_id uuid, p_networks text[], p_powers integer[],
  p_amount numeric, p_renewal numeric, p_pricing_version text,
  p_start_block bigint, p_token_contract text
) returns public.crypto_checkout_orders
language plpgsql security definer set search_path = ''
as $$
declare
  v_addr public.crypto_receive_addresses;
  v_order public.crypto_checkout_orders;
  v_entitlement public.client_entitlements;
  v_networks text[];
  v_powers integer[];
  v_current_powers integer[];
  v_amount numeric(18,6);
  v_suffix integer;
  v_upgrade boolean := coalesce(p_pricing_version like '%-upgrade', false);
begin
  if p_user_id is null or p_start_block is null or p_start_block < 0 or
     p_amount is null or p_amount <= 0 or p_amount > 100000 or
     p_renewal is null or p_renewal <= 0 or p_renewal > 100000 or
     p_pricing_version is null or length(p_pricing_version) > 80 or
     p_token_contract !~ '^0x[0-9a-fA-F]{40}$'
  then raise exception 'invalid checkout configuration' using errcode='22023'; end if;
  v_networks := public.normalize_networks(p_networks);
  v_powers := public.normalize_powers(p_powers);
  if cardinality(v_networks) < 1 then raise exception 'no network' using errcode='22023'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('checkout:'||p_user_id::text,0));
  select * into v_order from public.crypto_checkout_orders
    where user_id=p_user_id and status='awaiting_payment' for update;
  if found and v_order.expires_at > now() then
    if v_order.networks=v_networks and v_order.powers=v_powers and
       v_order.base_price_usd=p_amount and v_order.pricing_version=p_pricing_version then
      return v_order;
    end if;
    raise exception 'existing checkout in progress' using errcode='23505';
  elsif found then
    update public.crypto_checkout_orders set status='expired' where id=v_order.id;
  end if;

  if v_upgrade then
    if not exists (select 1 from public.licenses l where l.user_id=p_user_id and
      l.status='active' and l.starts_at<=now() and (l.expires_at is null or l.expires_at>now()))
    then raise exception 'upgrade requires active license' using errcode='23505'; end if;
    select * into v_entitlement from public.client_entitlements where user_id=p_user_id for update;
    if not found then raise exception 'upgrade entitlements missing' using errcode='P0002'; end if;
    v_current_powers := case when v_entitlement.powers_expires_at is null or
      v_entitlement.powers_expires_at>now() then v_entitlement.powers else '{}'::integer[] end;
    if not (v_entitlement.networks <@ v_networks) or not (v_current_powers <@ v_powers) or
       cardinality(v_networks)-cardinality(v_entitlement.networks)+
       cardinality(v_powers)-cardinality(v_current_powers) <> 1
    then raise exception 'upgrade must add exactly one entitlement' using errcode='22023'; end if;
  elsif exists (select 1 from public.licenses l where l.user_id=p_user_id and
    l.status='active' and (l.expires_at is null or l.expires_at>now()))
  then raise exception 'active license cannot create first-month order' using errcode='23505'; end if;

  if (select count(*) from public.crypto_checkout_orders o where o.user_id=p_user_id and
      o.created_at>now()-interval '24 hours') >= 3
  then raise exception 'checkout order rate limit' using errcode='54000'; end if;
  update public.crypto_checkout_orders set status='expired'
    where status='awaiting_payment' and expires_at<=now();

  select * into v_addr from public.crypto_receive_addresses a
  where a.is_enabled and a.chain_id=56 and lower(a.token_contract)=lower(p_token_contract) and
    not exists (select 1 from public.crypto_checkout_orders o where o.receive_address_id=a.id and
      (o.status in ('awaiting_payment','detected','confirmed','activating','review') or
       (o.status='expired' and o.expires_at>now()-interval '72 hours')))
  order by a.last_allocated_at nulls first,a.created_at,a.id limit 1 for update skip locked;
  if not found then raise exception 'checkout wallet not configured' using errcode='P0002'; end if;
  v_amount := null;
  for v_suffix in 1..99 loop
    if not exists (select 1 from public.crypto_checkout_orders o where
      o.receive_address_id=v_addr.id and o.amount_usdt=p_amount+(v_suffix::numeric/100)) then
      v_amount := p_amount+(v_suffix::numeric/100); exit;
    end if;
  end loop;
  if v_amount is null then raise exception 'no distinct quote amount available' using errcode='P0002'; end if;
  update public.crypto_receive_addresses set last_allocated_at=now(),is_assigned=true where id=v_addr.id;
  insert into public.crypto_checkout_orders
    (user_id,receive_address_id,networks,powers,amount_usdt,base_price_usd,renewal_usd,
     pricing_version,start_block,scan_cursor,status)
  values (p_user_id,v_addr.id,v_networks,v_powers,v_amount,p_amount,p_renewal,
          p_pricing_version,p_start_block,p_start_block,'awaiting_payment')
  returning * into v_order;
  return v_order;
end;
$$;
revoke all on function public.checkout_create_bep20_order(
  uuid,text[],integer[],numeric,numeric,text,bigint,text) from public,anon,authenticated;
grant execute on function public.checkout_create_bep20_order(
  uuid,text[],integer[],numeric,numeric,text,bigint,text) to service_role;

create or replace function public.checkout_settle_verified_bep20(
  p_order_id uuid, p_tx_hash text, p_log_index integer,
  p_block_number bigint, p_amount_raw numeric, p_block_time timestamptz
) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_order public.crypto_checkout_orders;
  v_license public.licenses;
  v_entitlement public.client_entitlements;
  v_current_powers integer[];
  v_license_id uuid;
  v_upgrade boolean;
begin
  select * into v_order from public.crypto_checkout_orders where id=p_order_id for update;
  if not found then raise exception 'order not found' using errcode='P0002'; end if;
  if v_order.status='activated' then
    if lower(v_order.tx_hash)=lower(p_tx_hash) then return false; end if;
    raise exception 'order already settled' using errcode='23505';
  end if;
  if v_order.status not in ('awaiting_payment','expired') or
     now()>v_order.expires_at+interval '24 hours' or p_block_time is null or
     p_block_time<v_order.created_at or p_block_time>v_order.expires_at or
     v_order.receive_address_id is null or p_tx_hash !~ '^0x[0-9a-fA-F]{64}$' or
     p_log_index is null or p_log_index<0 or p_block_number is null or p_block_number<=0 or
     p_amount_raw is null or p_amount_raw<>v_order.amount_usdt*1000000000000000000
  then raise exception 'payment not eligible for settlement' using errcode='22023'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_order.user_id::text,0));
  v_upgrade := v_order.pricing_version like '%-upgrade';
  select * into v_license from public.licenses where user_id=v_order.user_id and status='active'
    and starts_at<=now() and (expires_at is null or expires_at>now()) for update;

  if v_upgrade then
    if not found then raise exception 'active license required for upgrade' using errcode='23505'; end if;
    v_license_id := v_license.id;
    select * into v_entitlement from public.client_entitlements
      where user_id=v_order.user_id for update;
    if not found then raise exception 'upgrade entitlements missing' using errcode='P0002'; end if;
    v_current_powers := case when v_entitlement.powers_expires_at is null or
      v_entitlement.powers_expires_at>now() then v_entitlement.powers else '{}'::integer[] end;
    if not (v_entitlement.networks <@ v_order.networks) or not (v_current_powers <@ v_order.powers) or
       cardinality(v_order.networks)-cardinality(v_entitlement.networks)+
       cardinality(v_order.powers)-cardinality(v_current_powers) <> 1
    then raise exception 'paid upgrade no longer matches current license' using errcode='23505'; end if;
  elsif found then
    raise exception 'existing active license needs review' using errcode='23505';
  end if;

  insert into public.crypto_payment_events
    (order_id,chain_id,tx_hash,log_index,block_number,amount_raw)
  values (v_order.id,56,lower(p_tx_hash),p_log_index,p_block_number,p_amount_raw);

  if v_upgrade then
    update public.client_entitlements set
      networks=public.normalize_networks(v_order.networks),
      powers=public.normalize_powers(v_order.powers),
      powers_expires_at=case when cardinality(v_order.powers)>cardinality(v_current_powers)
        then now()+interval '30 days' else powers_expires_at end,
      updated_by=null
    where user_id=v_order.user_id;
  else
    update public.licenses set status='expired'
      where user_id=v_order.user_id and status='active';
    insert into public.client_entitlements(user_id,networks,powers,updated_by)
    values(v_order.user_id,public.normalize_networks(v_order.networks),
      public.normalize_powers(v_order.powers),null)
    on conflict(user_id) do update set
      networks=excluded.networks,powers=excluded.powers,updated_by=null;
    insert into public.licenses(user_id,status,starts_at,expires_at)
    values(v_order.user_id,'active',now(),now()+interval '30 days') returning id into v_license_id;
  end if;

  update public.crypto_checkout_orders set status='activated',tx_hash=lower(p_tx_hash),
    paid_at=now(),activated_at=now() where id=v_order.id;
  insert into public.admin_config_audit(actor_user_id,client_user_id,action,details)
  values(null,v_order.user_id,
    case when v_upgrade then 'crypto_checkout_automatic_upgrade'
      else 'crypto_checkout_automatic_activation' end,
    jsonb_build_object('order_id',v_order.id,'license_id',v_license_id,
      'tx_hash',lower(p_tx_hash),'networks',v_order.networks,'powers',v_order.powers));
  return true;
end;
$$;
revoke all on function public.checkout_settle_verified_bep20(
  uuid,text,integer,bigint,numeric,timestamptz) from public,anon,authenticated;
grant execute on function public.checkout_settle_verified_bep20(
  uuid,text,integer,bigint,numeric,timestamptz) to service_role;

create or replace function public.checkout_create_tron_order(
  p_user_id uuid, p_networks text[], p_powers integer[],
  p_amount numeric, p_renewal numeric, p_pricing_version text
) returns public.crypto_tron_orders
language plpgsql security definer set search_path=''
as $$
declare
  v_receiver public.crypto_payment_receivers_v2;
  v_order public.crypto_tron_orders;
  v_entitlement public.client_entitlements;
  v_networks text[];
  v_powers integer[];
  v_current_powers integer[];
  v_amount numeric(18,6);
  v_suffix integer;
  v_upgrade boolean := coalesce(p_pricing_version like '%-upgrade',false);
begin
  if p_user_id is null or p_amount is null or p_amount<=0 or p_amount>100000 or
     p_renewal is null or p_renewal<0 or p_renewal>100000 or
     p_pricing_version is null or length(p_pricing_version)>80
  then raise exception 'invalid tron payment quote' using errcode='22023'; end if;
  v_networks:=public.normalize_networks(p_networks);
  v_powers:=public.normalize_powers(p_powers);
  if cardinality(v_networks)<1 then raise exception 'invalid networks' using errcode='22023'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('checkout:'||p_user_id::text,0));
  select * into v_order from public.crypto_tron_orders where user_id=p_user_id and
    status='awaiting_payment' for update;
  if found then
    if v_order.expires_at>now() then
      if v_order.networks=v_networks and v_order.powers=v_powers and
         v_order.base_price_usd=p_amount and v_order.pricing_version=p_pricing_version
      then return v_order; end if;
      raise exception 'existing tron checkout' using errcode='23505';
    else update public.crypto_tron_orders set status='expired' where id=v_order.id; end if;
  end if;
  if exists(select 1 from public.crypto_checkout_orders where user_id=p_user_id and
    (status in ('detected','confirmed','activating','review') or
     (status='awaiting_payment' and expires_at>now())))
  then raise exception 'another blockchain checkout is open' using errcode='23505'; end if;
  if exists(select 1 from public.crypto_tron_orders where user_id=p_user_id and status='review')
  then raise exception 'previous tron payment needs review' using errcode='23505'; end if;

  if v_upgrade then
    if not exists(select 1 from public.licenses where user_id=p_user_id and status='active' and
      starts_at<=now() and (expires_at is null or expires_at>now()))
    then raise exception 'upgrade requires active license' using errcode='23505'; end if;
    select * into v_entitlement from public.client_entitlements where user_id=p_user_id for update;
    if not found then raise exception 'upgrade entitlements missing' using errcode='P0002'; end if;
    v_current_powers:=case when v_entitlement.powers_expires_at is null or
      v_entitlement.powers_expires_at>now() then v_entitlement.powers else '{}'::integer[] end;
    if not (v_entitlement.networks<@v_networks) or not (v_current_powers<@v_powers) or
       cardinality(v_networks)-cardinality(v_entitlement.networks)+
       cardinality(v_powers)-cardinality(v_current_powers)<>1
    then raise exception 'upgrade must add exactly one entitlement' using errcode='22023'; end if;
  elsif exists(select 1 from public.licenses where user_id=p_user_id and status='active' and
    (expires_at is null or expires_at>now()))
  then raise exception 'active license cannot create first-month checkout' using errcode='23505'; end if;

  if (select count(*) from public.crypto_tron_orders where user_id=p_user_id and
        created_at>now()-interval '24 hours')+
     (select count(*) from public.crypto_checkout_orders where user_id=p_user_id and
        created_at>now()-interval '24 hours')>=3
  then raise exception 'checkout rate limit' using errcode='54000'; end if;
  if p_pricing_version like '%-welcome' and
    (exists(select 1 from public.crypto_tron_orders where user_id=p_user_id and
      status='activated' and pricing_version like '%-welcome') or
     exists(select 1 from public.crypto_checkout_orders where user_id=p_user_id and
      status='activated' and pricing_version like '%-welcome'))
  then raise exception 'welcome already consumed' using errcode='23505'; end if;

  select * into v_receiver from public.crypto_payment_receivers_v2 a
  where a.payment_method_id='usdt-trc20' and a.is_enabled and
    exists(select 1 from public.crypto_payment_methods_v2 m where
      m.id=a.payment_method_id and m.is_enabled) and
    not exists(select 1 from public.crypto_tron_orders o where o.receiver_id=a.id and
      (o.status in ('awaiting_payment','review') or
       (o.status='expired' and o.expires_at>now()-interval '72 hours')))
  order by a.last_allocated_at nulls first,a.created_at,a.id limit 1 for update skip locked;
  if not found then raise exception 'no available TRON receive address' using errcode='P0002'; end if;
  for v_suffix in 1..99 loop
    if not exists(select 1 from public.crypto_tron_orders where receiver_id=v_receiver.id and
      amount_usdt=p_amount+(v_suffix::numeric/100))
    then v_amount:=p_amount+(v_suffix::numeric/100); exit; end if;
  end loop;
  if v_amount is null then raise exception 'quote amount exhausted' using errcode='P0002'; end if;
  update public.crypto_payment_receivers_v2 set last_allocated_at=now() where id=v_receiver.id;
  insert into public.crypto_tron_orders(user_id,receiver_id,networks,powers,amount_usdt,
    base_price_usd,renewal_usd,pricing_version)
  values(p_user_id,v_receiver.id,v_networks,v_powers,v_amount,p_amount,p_renewal,p_pricing_version)
  returning * into v_order;
  return v_order;
end;
$$;
revoke all on function public.checkout_create_tron_order(uuid,text[],integer[],numeric,numeric,text)
  from public,anon,authenticated;
grant execute on function public.checkout_create_tron_order(uuid,text[],integer[],numeric,numeric,text)
  to service_role;

create or replace function public.checkout_settle_verified_tron(
  p_order_id uuid, p_tx_hash text, p_log_index integer,
  p_block_number bigint, p_amount_raw numeric, p_block_time timestamptz
) returns boolean
language plpgsql security definer set search_path=''
as $$
declare
  v_order public.crypto_tron_orders;
  v_license public.licenses;
  v_entitlement public.client_entitlements;
  v_current_powers integer[];
  v_license_id uuid;
  v_upgrade boolean;
begin
  select * into v_order from public.crypto_tron_orders where id=p_order_id for update;
  if not found then raise exception 'TRON order not found' using errcode='P0002'; end if;
  if v_order.status='activated' then
    if v_order.tx_hash=p_tx_hash then return false; end if;
    raise exception 'TRON order already settled' using errcode='23505';
  end if;
  if v_order.status not in ('awaiting_payment','expired') or
     now()>v_order.expires_at+interval '72 hours' or p_block_time is null or
     p_block_time<v_order.created_at or p_block_time>v_order.expires_at or
     p_tx_hash!~'^[0-9a-f]{64}$' or p_log_index is null or p_log_index<0 or
     p_block_number is null or p_block_number<=0 or p_amount_raw is null or
     p_amount_raw<>v_order.amount_usdt*1000000 or
     not exists(select 1 from public.crypto_payment_receivers_v2 where
       id=v_order.receiver_id and payment_method_id='usdt-trc20')
  then raise exception 'TRON payment ineligible' using errcode='22023'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_order.user_id::text,0));
  v_upgrade:=v_order.pricing_version like '%-upgrade';
  select * into v_license from public.licenses where user_id=v_order.user_id and status='active'
    and starts_at<=now() and (expires_at is null or expires_at>now()) for update;
  if v_upgrade then
    if not found then raise exception 'active license required for upgrade' using errcode='23505'; end if;
    v_license_id:=v_license.id;
    select * into v_entitlement from public.client_entitlements where user_id=v_order.user_id for update;
    if not found then raise exception 'upgrade entitlements missing' using errcode='P0002'; end if;
    v_current_powers:=case when v_entitlement.powers_expires_at is null or
      v_entitlement.powers_expires_at>now() then v_entitlement.powers else '{}'::integer[] end;
    if not (v_entitlement.networks<@v_order.networks) or not (v_current_powers<@v_order.powers) or
       cardinality(v_order.networks)-cardinality(v_entitlement.networks)+
       cardinality(v_order.powers)-cardinality(v_current_powers)<>1
    then raise exception 'paid upgrade no longer matches current license' using errcode='23505'; end if;
  elsif found then raise exception 'client already has active license' using errcode='23505'; end if;

  insert into public.crypto_tron_events(order_id,tx_hash,log_index,block_number,amount_raw)
  values(v_order.id,p_tx_hash,p_log_index,p_block_number,p_amount_raw);
  if v_upgrade then
    update public.client_entitlements set
      networks=public.normalize_networks(v_order.networks),
      powers=public.normalize_powers(v_order.powers),
      powers_expires_at=case when cardinality(v_order.powers)>cardinality(v_current_powers)
        then now()+interval '30 days' else powers_expires_at end,
      updated_by=null
    where user_id=v_order.user_id;
  else
    update public.licenses set status='expired' where user_id=v_order.user_id and status='active';
    insert into public.client_entitlements(user_id,networks,powers,updated_by)
    values(v_order.user_id,public.normalize_networks(v_order.networks),
      public.normalize_powers(v_order.powers),null)
    on conflict(user_id) do update set networks=excluded.networks,
      powers=excluded.powers,updated_by=null;
    insert into public.licenses(user_id,status,starts_at,expires_at)
    values(v_order.user_id,'active',now(),now()+interval '30 days') returning id into v_license_id;
  end if;

  update public.crypto_tron_orders set status='activated',tx_hash=p_tx_hash,
    paid_at=now(),activated_at=now() where id=v_order.id;
  insert into public.admin_config_audit(actor_user_id,client_user_id,action,details)
  values(null,v_order.user_id,
    case when v_upgrade then 'tron_checkout_automatic_upgrade'
      else 'tron_checkout_automatic_activation' end,
    jsonb_build_object('order_id',v_order.id,'license_id',v_license_id,'tx_hash',p_tx_hash,
      'network','TRON','asset','USDT','networks',v_order.networks,'powers',v_order.powers));
  return true;
end;
$$;
revoke all on function public.checkout_settle_verified_tron(
  uuid,text,integer,bigint,numeric,timestamptz) from public,anon,authenticated;
grant execute on function public.checkout_settle_verified_tron(
  uuid,text,integer,bigint,numeric,timestamptz) to service_role;
