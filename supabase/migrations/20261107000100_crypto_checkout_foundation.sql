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
  created_at timestamptz not null default now(),
  unique (chain_id, address)
);
create table if not exists public.crypto_checkout_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid references public.access_requests(id) on delete set null,
  receive_address_id uuid unique references public.crypto_receive_addresses(id) on delete restrict,
  networks text[] not null check (cardinality(networks) between 1 and 6),
  powers integer[] not null default '{}',
  amount_usdt numeric(18,6) not null check (amount_usdt > 0 and amount_usdt <= 100000),
  renewal_usd numeric(10,2) not null check (renewal_usd >= 0 and renewal_usd <= 100000),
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
