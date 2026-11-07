-- BULLION / USDT on BNB Smart Chain: safe, additive foundation.
-- Live payment creation is intentionally OFF until a verified receiving address,
-- a chain indexer, and atomic activation are configured and tested.
create table if not exists public.crypto_receive_addresses (
  id uuid primary key default gen_random_uuid(),
  chain_id bigint not null default 56 check (chain_id = 56),
  token_contract text not null check (token_contract ~ '^0x[0-9A-Fa-f]{40}$'),
  address text not null check (address ~ '^0x[0-9A-Fa-f]{40}$'),
  is_enabled boolean not null default false,
  is_assigned boolean not null default false,
  label text check (label is null or char_length(label) <= 60),
  last_allocated_at timestamptz,
  created_at timestamptz not null default now(),
  unique (chain_id, address)
);
create table if not exists public.crypto_checkout_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid references public.access_requests(id) on delete set null,
  receive_address_id uuid references public.crypto_receive_addresses(id) on delete restrict,
  networks text[] not null check (cardinality(networks) between 1 and 6),
  powers integer[] not null default '{}',
  amount_usdt numeric(18,6) not null check (amount_usdt > 0 and amount_usdt <= 100000),
  renewal_usd numeric(10,2) not null check (renewal_usd >= 0 and renewal_usd <= 100000),
  base_price_usd numeric(10,2) check (base_price_usd is null or base_price_usd > 0),
  pricing_version text not null,
  chain_id bigint not null default 56 check (chain_id = 56),
  status text not null default 'draft' check (status in
    ('draft','awaiting_payment','detected','confirmed','activating','activated','expired','review','cancelled')),
  tx_hash text unique check (tx_hash is null or tx_hash ~ '^0x[0-9A-Fa-f]{64}$'),
  paid_at timestamptz,
  activated_at timestamptz,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 minutes'),
  constraint activated_requires_confirmation check (status <> 'activated' or (paid_at is not null and activated_at is not null)),
  constraint paid_requires_tx check (paid_at is null or tx_hash is not null),
  constraint active_requires_address check (status not in ('awaiting_payment','detected','confirmed','activating','activated') or receive_address_id is not null)
);
create index if not exists crypto_checkout_orders_user_idx on public.crypto_checkout_orders(user_id, created_at desc);
create index if not exists crypto_checkout_orders_due_idx on public.crypto_checkout_orders(status, created_at)
  where status in ('awaiting_payment','detected','confirmed','activating');
create table if not exists public.crypto_payment_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.crypto_checkout_orders(id) on delete cascade,
  chain_id bigint not null check (chain_id = 56),
  tx_hash text not null check (tx_hash ~ '^0x[0-9A-Fa-f]{64}$'),
  log_index integer not null check (log_index >= 0),
  block_number bigint not null check (block_number > 0),
  amount_raw numeric(78,0) not null check (amount_raw > 0),
  observed_at timestamptz not null default now(),
  unique (chain_id, tx_hash, log_index)
);
alter table public.crypto_receive_addresses enable row level security;
alter table public.crypto_checkout_orders enable row level security;
alter table public.crypto_payment_events enable row level security;
revoke all on public.crypto_receive_addresses from public, anon, authenticated;
revoke all on public.crypto_checkout_orders from public, anon, authenticated;
revoke all on public.crypto_payment_events from public, anon, authenticated;
-- Customers can read their OWN order's status, but never submit a transfer,
-- set a paid flag, select/rotate receiving addresses, or activate licenses.
grant select on public.crypto_checkout_orders to authenticated;
create policy "customer_read_own_crypto_checkout_orders" on public.crypto_checkout_orders
  for select to authenticated using (user_id = (select auth.uid()));
comment on table public.crypto_checkout_orders is
  'Disabled-by-default USDT/BEP20 checkout. No client insert/update privileges.';

-- Only a trusted server process can create orders or confirm payments.
alter table public.crypto_checkout_orders
  add column start_block bigint check (start_block is null or start_block >= 0),
  add column scan_cursor bigint check (scan_cursor is null or scan_cursor >= 0);
create unique index if not exists crypto_checkout_one_open_per_address
  on public.crypto_checkout_orders(receive_address_id)
  where status in ('awaiting_payment','detected','confirmed','activating','review');
create unique index if not exists crypto_checkout_one_open_per_user
  on public.crypto_checkout_orders(user_id) where status in ('awaiting_payment','detected','confirmed','activating');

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
  v_networks text[];
  v_powers integer[];
  v_amount numeric(18,6);
  v_suffix integer;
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
    where user_id=p_user_id and status='awaiting_payment'
    for update;
  if found and v_order.expires_at > now() then
    if v_order.networks = v_networks and v_order.powers = v_powers and
       v_order.base_price_usd = p_amount and v_order.pricing_version = p_pricing_version then
      return v_order;
    end if;
    raise exception 'existing checkout in progress' using errcode='23505';
  elsif found then
    update public.crypto_checkout_orders set status='expired' where id=v_order.id;
  end if;

  if exists (
    select 1 from public.licenses l
    where l.user_id=p_user_id and l.status='active'
      and (l.expires_at is null or l.expires_at>now())
  ) then raise exception 'active license cannot create first-month order' using errcode='23505'; end if;
  if (select count(*) from public.crypto_checkout_orders o
      where o.user_id=p_user_id and o.created_at>now()-interval '24 hours') >= 3
  then raise exception 'checkout order rate limit' using errcode='54000'; end if;

  -- An expired order is kept under watch for a further 24 hours.
  -- One active order per wallet; wallets can be reused after confirmed settlement.
  -- Stale orders can be retried only after a cooling-off period.
  -- A new order always uses a fresh, never-reused amount identifier.
  update public.crypto_checkout_orders
    set status='expired'
    where status='awaiting_payment' and expires_at <= now();

  select * into v_addr from public.crypto_receive_addresses a
  where a.is_enabled and a.chain_id=56 and
    lower(a.token_contract)=lower(p_token_contract) and
    not exists (
      select 1 from public.crypto_checkout_orders o
      where o.receive_address_id=a.id and
        (o.status in ('awaiting_payment','detected','confirmed','activating','review')
         or (o.status='expired' and o.expires_at > now()-interval '72 hours'))
    )
  order by a.last_allocated_at nulls first, a.created_at, a.id
  limit 1 for update skip locked;
  if not found then raise exception 'checkout wallet not configured' using errcode='P0002'; end if;
  -- Quote-identifying cents. Never reuse an exact amount on the same
  -- wallet (even for an expired order); ambiguous payments are reviewed.
  -- The customer sees and approves this exact USDT amount before sending.
  v_amount := null;
  for v_suffix in 1..99 loop
    if not exists (
      select 1 from public.crypto_checkout_orders o
      where o.receive_address_id=v_addr.id
        and o.amount_usdt=p_amount+(v_suffix::numeric/100)
        
    ) then
      v_amount := p_amount+(v_suffix::numeric/100);
      exit;
    end if;
  end loop;
  if v_amount is null then
    raise exception 'no distinct quote amount available' using errcode='P0002';
  end if;
  update public.crypto_receive_addresses set last_allocated_at=now(), is_assigned=true where id=v_addr.id;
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

-- Atomic, idempotent payment settlement and license issuance.
-- The trusted RPC is only called AFTER the chain receipt is verified on the server.
create or replace function public.checkout_settle_verified_bep20(
  p_order_id uuid, p_tx_hash text, p_log_index integer,
  p_block_number bigint, p_amount_raw numeric, p_block_time timestamptz
) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_order public.crypto_checkout_orders;
  v_license uuid;
  v_existing public.licenses;
begin
  select * into v_order from public.crypto_checkout_orders
    where id=p_order_id for update;
  if not found then raise exception 'order not found' using errcode='P0002'; end if;
  if v_order.status='activated' then
    if lower(v_order.tx_hash)=lower(p_tx_hash) then return false; end if;
    raise exception 'order already settled' using errcode='23505';
  end if;
  if v_order.status not in ('awaiting_payment','expired') or
     now() > v_order.expires_at + interval '24 hours' or
     p_block_time is null or p_block_time < v_order.created_at or
     p_block_time > v_order.expires_at or
     v_order.receive_address_id is null or
     p_tx_hash !~ '^0x[0-9a-fA-F]{64}$' or
     p_log_index is null or p_log_index < 0 or
     p_block_number is null or p_block_number <= 0 or
     p_amount_raw is null or p_amount_raw <> v_order.amount_usdt * 1000000000000000000
  then raise exception 'payment not eligible for settlement' using errcode='22023'; end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_order.user_id::text,0));
  select * into v_existing from public.licenses
    where user_id=v_order.user_id and status='active' for update;
  if found and (v_existing.expires_at is null or v_existing.expires_at > now()) then
    raise exception 'existing active license needs review' using errcode='23505'; end if;
  if found then
    update public.licenses set status='expired' where id=v_existing.id;
  end if;
  insert into public.crypto_payment_events
    (order_id,chain_id,tx_hash,log_index,block_number,amount_raw)
  values (v_order.id,56,lower(p_tx_hash),p_log_index,p_block_number,p_amount_raw);
  insert into public.client_entitlements (user_id,networks,powers,updated_by)
  values (v_order.user_id,public.normalize_networks(v_order.networks),
          public.normalize_powers(v_order.powers),null)
  on conflict (user_id) do update
    set networks=excluded.networks,powers=excluded.powers,updated_by=null;
  insert into public.licenses (user_id,status,starts_at,expires_at)
  values (v_order.user_id,'active',now(),now()+interval '30 days')
  returning id into v_license;
  update public.crypto_checkout_orders set
    status='activated',tx_hash=lower(p_tx_hash),paid_at=now(),activated_at=now()
  where id=v_order.id;
  insert into public.admin_config_audit (actor_user_id,client_user_id,action,details)
  values (null,v_order.user_id,'crypto_checkout_automatic_activation',
    jsonb_build_object('order_id',v_order.id,'license_id',v_license,'tx_hash',lower(p_tx_hash)));
  return true;
end;
$$;
revoke all on function public.checkout_settle_verified_bep20(
  uuid,text,integer,bigint,numeric,timestamptz) from public,anon,authenticated;
grant execute on function public.checkout_settle_verified_bep20(
  uuid,text,integer,bigint,numeric,timestamptz) to service_role;
