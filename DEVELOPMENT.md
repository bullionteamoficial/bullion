# BULLION Development

## Environments

Production and Development must remain separate Supabase projects. Vercel Production keeps its current variables. Local development uses `.env.development.local`, copied from `.env.example`, with public values from **BULLION DEV** only.

Required local values:

- `NEXT_PUBLIC_SUPABASE_URL`: BULLION DEV project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: BULLION DEV publishable key.
- `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL`: only when a v0 preview callback override is needed.

Never commit `.env.development.local`, access tokens, database passwords, service-role keys, or Production values.

## Migration order

Supabase applies filenames lexicographically:

1. `20261006000100_profiles_and_licenses.sql` — profiles, licenses, RLS, active-license index.
2. `20261013000100_admin_roles.sql` — admin role and `is_admin()`.
3. `20261014000100_admin_license_overview.sql` — read-only administrative overview.
4. `20261015000100_admin_license_management.sql` — secured management RPCs and audit log.

Do not edit an applied migration. Add a later timestamped migration for every schema change.

## Reproducible local database

Docker is required by Supabase CLI.

```bash
pnpm install --frozen-lockfile
pnpm db:start
pnpm db:reset
pnpm db:test
pnpm db:stop --no-backup
```

`db:reset` rebuilds only the local Docker database and applies all migrations in order. `db:test` creates disposable users through local GoTrue and runs the RPC suite inside a transaction that rolls back. It refuses to run unless the expected local Supabase container is active and never reads remote credentials.

The two-session scenarios in `supabase/tests/admin_license_management_concurrency.sql` remain a manual concurrency check on an isolated local or BULLION DEV database.

## Linking BULLION DEV manually

Remote linking and migration execution are intentionally not automated. When authorized, authenticate the CLI locally without committing credentials, then link using the **BULLION DEV project reference only**:

```bash
pnpm exec supabase login
pnpm exec supabase link --project-ref <BULLION_DEV_PROJECT_REF>
pnpm exec supabase migration list
pnpm exec supabase db push --dry-run
```

Review the dry run before any remote `db push`. Never link this working copy to Production while developing or testing Stage 3.2A.

## CI isolation

GitHub Actions starts a fresh local Supabase stack, resets it from repository migrations, creates disposable Auth users, and runs database tests. No Supabase secrets or remote project references are required. The application job uses non-secret local placeholders only for build-time public configuration.
