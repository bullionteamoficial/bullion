-- BULLION: minimal, privacy-preserving email outreach ledger.
-- Only the server-side service role can read/write these tables.
-- The user's explicit marketing consent lives in auth.users.raw_user_meta_data.
create table if not exists public.lead_outreach_delivery (
  user_id uuid not null references auth.users(id) on delete cascade,
  stage text not null check (stage in ('24h','72h')),
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (user_id, stage)
);

create table if not exists public.lead_outreach_unsubscribed (
  user_id uuid primary key references auth.users(id) on delete cascade,
  unsubscribed_at timestamptz not null default now()
);

alter table public.lead_outreach_delivery enable row level security;
alter table public.lead_outreach_unsubscribed enable row level security;

revoke all on table public.lead_outreach_delivery from public, anon, authenticated;
revoke all on table public.lead_outreach_unsubscribed from public, anon, authenticated;
grant select, insert, update, delete on public.lead_outreach_delivery to service_role;
grant select, insert, update, delete on public.lead_outreach_unsubscribed to service_role;

create index if not exists lead_outreach_delivery_sent_idx on public.lead_outreach_delivery (sent_at);
comment on table public.lead_outreach_delivery is 'Internal email deduplication for opt-in BULLION license onboarding.';
