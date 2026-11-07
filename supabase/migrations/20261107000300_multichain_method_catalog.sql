-- BULLION payment catalog v2: additive preparation only. NO new payment method is enabled.
-- Do not modify legacy BEP20 tables or their settlement functions.
create table if not exists public.crypto_payment_methods_v2 (
  id text primary key check (char_length(id) between 4 and 48),
  symbol text not null check (symbol in ('USDT','USDC','BTC')),
  network text not null,
  family text not null check (family in ('evm','tron','bitcoin')),
  chain_id bigint,
  token_contract text,
  decimals smallint not null check (decimals between 0 and 18),
  is_enabled boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  constraint crypto_payment_method_family_check check (
    (family='evm' and chain_id is not null and token_contract ~ '^0x[0-9A-Fa-f]{40}$')
    or (family='tron' and chain_id is null and token_contract ~ '^T[1-9A-HJ-NP-Za-km-z]{33}$')
    or (family='bitcoin' and chain_id is null and token_contract is null)
  )
);

create table if not exists public.crypto_payment_receivers_v2 (
  id uuid primary key default gen_random_uuid(),
  payment_method_id text not null references public.crypto_payment_methods_v2(id) on delete restrict,
  address text not null check (char_length(address) between 26 and 100),
  label text check (label is null or char_length(label) <= 80),
  is_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index if not exists crypto_payment_receiver_method_address_v2
  on public.crypto_payment_receivers_v2(payment_method_id,lower(address));

alter table public.crypto_payment_methods_v2 enable row level security;
alter table public.crypto_payment_receivers_v2 enable row level security;
revoke all on table public.crypto_payment_methods_v2 from public, anon, authenticated;
revoke all on table public.crypto_payment_receivers_v2 from public, anon, authenticated;
grant select, insert, update, delete on table public.crypto_payment_methods_v2 to service_role;
grant select, insert, update, delete on table public.crypto_payment_receivers_v2 to service_role;
-- No anon/authenticated policies. No exposed order or settlement RPC.
insert into public.crypto_payment_methods_v2
  (id,symbol,network,family,chain_id,token_contract,decimals,is_enabled)
values
  ('usdt-bep20','USDT','BNB Smart Chain (BEP20)','evm',56,'0x55d398326f99059ff775485246999027b3197955',18,false),
  ('usdt-trc20','USDT','Tron (TRC20)','tron',null,'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',6,false),
  ('usdt-erc20','USDT','Ethereum (ERC20)','evm',1,'0xdAC17F958D2ee523a2206206994597C13D831ec7',6,false),
  ('usdc-base','USDC','Base','evm',8453,'0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',6,false),
  ('btc-bitcoin','BTC','Bitcoin mainnet','bitcoin',null,null,8,false)
on conflict (id) do nothing;

comment on table public.crypto_payment_methods_v2 is
  'Disabled method catalog only. Enabling a row alone DOES NOT enable checkout; separate server-side verifier and tested order workflow required.';
comment on table public.crypto_payment_receivers_v2 is
  'Public receiving addresses for future methods. Never store signing keys, seed phrases or secrets.';
