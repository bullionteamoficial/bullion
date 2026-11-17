-- Transactional email-verification reminders. No changes to existing customers or auth status.
create table if not exists public.email_verification_reminders (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reserved_at timestamptz not null default now(),
  sent_at timestamptz
);
alter table public.email_verification_reminders enable row level security;
revoke all on public.email_verification_reminders from public, anon, authenticated;
grant select, insert, update, delete on public.email_verification_reminders to service_role;
comment on table public.email_verification_reminders is
  'One transactional reminder per unconfirmed registration; server-only access.';
