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

## Remote BULLION DEV deployment

The only approved remote target is BULLION DEV with public project reference
`vzljvvgmfohuhaohxvjg`. The guarded script refuses every other reference and
rechecks `supabase/.temp/project-ref` immediately before a remote database command.
Production references, URLs, credentials, and data are not part of this workflow.

### Secure credential setup

1. Install dependencies with `pnpm install --frozen-lockfile`.
2. Authenticate locally with `pnpm exec supabase login`. The CLI stores its token
   outside this repository. Never paste or commit the token, database password,
   service-role key, or any `.env.*` file.
3. Export only the non-secret approved reference:

   ```bash
   export BULLION_DEV_PROJECT_REF=vzljvvgmfohuhaohxvjg
   ```

### Inspect before applying

```bash
pnpm db:dev:dry-run
```

The command links only to the approved reference, verifies the local link, and runs
`supabase db push --linked --dry-run`. Review the ordered pending migrations:

1. `20261006000100_profiles_and_licenses.sql`
2. `20261013000100_admin_roles.sql`
3. `20261014000100_admin_license_overview.sql`
4. `20261015000100_admin_license_management.sql`

Do not proceed if the target or migration list differs.

### Apply only after explicit authorization

No remote migration runs during validation or CI. After separate approval:

```bash
export BULLION_DEV_APPLY_CONFIRMATION=APPLY_TO_BULLION_DEV_vzljvvgmfohuhaohxvjg
pnpm db:dev:apply
unset BULLION_DEV_APPLY_CONFIRMATION
```

This path uses `supabase db push --linked`; it never invokes remote `db reset`.

### Verify with fictitious DEV users

After migration, create confirmed fictitious admin and client accounts in BULLION DEV,
never reusing real emails or Production UUIDs. Promote only the fictitious admin in
`public.profiles`, then verify:

- non-admin activation, renewal, and revocation are denied;
- activation creates one active license with correct dates and audit data;
- duplicate/current activation is rejected;
- elapsed active history emits `expire` before replacement activation;
- renewal, revocation, audit snapshots, and the unique constraint behave correctly;
- the client can read only their own license under RLS;
- Dashboard access follows `status = 'active'`, `starts_at <= now()`, and a future or
  null `expires_at`.

Use DEV-only identities. Cleanup requires a separately reviewed DEV-only procedure.
The automated `pnpm db:test` suite remains local and rollback-based; CI never contacts
BULLION DEV or Production.

## GitHub Actions deployment to BULLION DEV

The manual workflow `.github/workflows/deploy-bullion-dev.yml` can run from
`v0/admin-license-management-backend`; merging to `main` is not required. It defaults
to `dry-run`, has read-only repository permissions, serializes remote migration runs,
and calls the same guarded deployment script.

Configure these GitHub Actions secrets for DEV only under **GitHub repository →
Settings → Secrets and variables → Actions → New repository secret**:

- `BULLION_DEV_SUPABASE_ACCESS_TOKEN`: create a personal access token from Supabase
  account settings → Access Tokens. It must belong to an account authorized for
  BULLION DEV. Never use or store a Production-specific token.
- `BULLION_DEV_SUPABASE_DB_PASSWORD`: the database password for BULLION DEV, available
  from the DEV project connection settings. Never use the Production password.

Secret values are passed only as masked environment variables and are never printed.
For stronger apply protection, create the GitHub Environment
`bullion-dev-migrations` under **Settings → Environments**, add required reviewers,
and prevent self-review where the repository plan supports it. The `apply` job uses
this environment; the default `dry-run` job does not need approval.

To run the non-mutating inspection from GitHub:

1. Open **Actions → BULLION DEV migrations → Run workflow**.
2. Select branch `v0/admin-license-management-backend`.
3. Keep `mode` set to `dry-run` and leave confirmation empty.
4. Run the workflow and inspect the pending migration output. The script invokes
   `supabase db push --linked --dry-run`; it does not apply migrations.

To apply only after a separate authorization, select `apply` and enter exactly
`APPLY_TO_BULLION_DEV_vzljvvgmfohuhaohxvjg`. GitHub Environment approval is the
additional guard. The script independently validates both the supplied and linked
project references immediately before `db push`.

## CI isolation

GitHub Actions starts a fresh local Supabase stack, resets it from repository migrations, creates disposable Auth users, and runs database tests. No Supabase secrets or remote project references are required. The application job uses non-secret local placeholders only for build-time public configuration. The validation workflow remains separate from the manual remote DEV workflow.
