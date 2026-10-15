// Rehearses the Production upgrade bundle on an in-memory Postgres (PGlite) that mimics
// Production: profiles(role) + licenses WITHOUT plan, existing policies/triggers/functions,
// one profile and one revoked license. No network, no Supabase, no real data.
//
// Run: npm i --prefix /tmp/pglite-test @electric-sql/pglite
//      NODE_PATH=/tmp/pglite-test/node_modules node scripts/test-production-migration.cjs

const fs = require('node:fs')
const path = require('node:path')
const { PGlite } = require('@electric-sql/pglite')

const sqlDir = path.join(__dirname, '..', 'supabase', 'production')
const migrationsDir = path.join(__dirname, '..', 'supabase', 'migrations')
const read = (file) => fs.readFileSync(file, 'utf8')

const bundleEntries = read(path.join(sqlDir, 'bundle.txt')).split('\n').filter(Boolean)
const bundle = bundleEntries.map((entry) => read(path.join(sqlDir, entry))).join('\n')
const rollbackSql = read(path.join(sqlDir, 'rollback_additive.sql'))
const verifySql = read(path.join(sqlDir, '90_verify.sql'))
const checksSql = read(path.join(sqlDir, '01_checks.sql'))

const ADMIN_ID = '11111111-1111-1111-1111-111111111111'
const CLIENT_ID = '22222222-2222-2222-2222-222222222222'
const LICENSE_ID = '33333333-3333-3333-3333-333333333333'

let passed = 0
const failures = []

function ok(name, condition, detail = '') {
  if (condition) {
    passed += 1
    console.log(`  ok   ${name}`)
  } else {
    failures.push(`${name} ${detail}`)
    console.log(`  FAIL ${name} ${detail}`)
  }
}

async function expectError(name, promise, fragment) {
  try {
    await promise
    ok(name, false, '(no error was raised)')
  } catch (error) {
    ok(name, String(error.message).includes(fragment), `(got: ${error.message})`)
  }
}

async function newProductionLikeDb() {
  const db = new PGlite()
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create role service_role nologin;
    create schema auth;
    create table auth.users (
      id uuid primary key default gen_random_uuid(),
      email text,
      created_at timestamptz not null default now(),
      last_sign_in_at timestamptz
    );
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
  `)
  // Production state: the original base migration without licenses.plan, plus roles and the overview functions.
  const base = read(path.join(migrationsDir, '20261006000100_profiles_and_licenses.sql')).replace(
    /^\s*plan text not null default.*\n/m,
    '',
  )
  await db.exec(base)
  await db.exec(read(path.join(migrationsDir, '20261013000100_admin_roles.sql')))
  await db.exec(read(path.join(migrationsDir, '20261014000100_admin_license_overview.sql')))
  await db.exec(`
    insert into auth.users (id, email) values ('${ADMIN_ID}', 'owner@bullion.test');
    update public.profiles set role = 'admin' where id = '${ADMIN_ID}';
    insert into public.licenses (id, user_id, status, starts_at, expires_at)
    values ('${LICENSE_ID}', '${ADMIN_ID}', 'revoked', now() - interval '60 days', now() + interval '30 days');
    insert into auth.users (id, email) values ('${CLIENT_ID}', 'client@bullion.test');
  `)
  // The client above is created after the fixture snapshot of "1 profile / 1 license": remove it so
  // the fixture matches Production exactly (one profile, one license).
  await db.exec(`delete from auth.users where id = '${CLIENT_ID}'`)
  return db
}

async function snapshotRows(db) {
  const profiles = await db.query(`select (to_jsonb(p)) as row from public.profiles p order by id`)
  const licenses = await db.query(`select (to_jsonb(l) - 'plan') as row from public.licenses l order by id`)
  return JSON.stringify({ profiles: profiles.rows, licenses: licenses.rows })
}

async function applyBundle(db) {
  await db.exec('begin;')
  try {
    await db.exec(bundle)
    await db.exec('commit;')
  } catch (error) {
    await db.exec('rollback;')
    throw error
  }
}

async function asUser(db, role, uid, fn) {
  await db.exec(`set role ${role}`)
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [uid ?? ''])
  try {
    return await fn()
  } finally {
    await db.exec('reset role')
  }
}

async function main() {
  console.log('1. fixture looks like Production')
  let db = await newProductionLikeDb()
  const before = await snapshotRows(db)
  const cols = await db.query(
    `select count(*)::int as n from pg_attribute where attrelid in ('public.profiles'::regclass,'public.licenses'::regclass) and attnum > 0 and not attisdropped`,
  )
  ok('profiles + licenses have 11 columns before (4 + 7)', cols.rows[0].n === 11, `(got ${cols.rows[0].n})`)
  await db.exec(checksSql)
  ok('read-only checks pass on the Production-like state', true)

  console.log('2. dry-run (bundle inside a rolled-back transaction) changes nothing')
  await db.exec('begin;')
  await db.exec(bundle)
  await db.exec('rollback;')
  const afterDry = await db.query(`select to_regclass('public.access_requests') as t, (select count(*)::int from pg_attribute where attrelid = 'public.licenses'::regclass and attname = 'plan' and not attisdropped) as plan`)
  ok('no new table after rollback', afterDry.rows[0].t === null)
  ok('no plan column after rollback', afterDry.rows[0].plan === 0)
  ok('rows identical after rollback', (await snapshotRows(db)) === before)

  console.log('3. apply')
  await applyBundle(db)
  const cols2 = await db.query(
    `select count(*)::int as n from pg_attribute where attrelid in ('public.profiles'::regclass,'public.licenses'::regclass) and attnum > 0 and not attisdropped`,
  )
  ok('profiles + licenses have 12 columns after', cols2.rows[0].n === 12, `(got ${cols2.rows[0].n})`)
  ok('existing profile and license rows are byte-identical (plan excluded)', (await snapshotRows(db)) === before)
  const lic = await db.query(`select status, plan from public.licenses where id = '${LICENSE_ID}'`)
  ok('existing license kept status=revoked and got plan=standard', lic.rows[0].status === 'revoked' && lic.rows[0].plan === 'standard')
  const role = await db.query(`select role from public.profiles where id = '${ADMIN_ID}'`)
  ok('existing admin role preserved', role.rows[0].role === 'admin')
  await db.exec(verifySql)
  ok('standalone verify passes', true)

  console.log('4. re-running the bundle is refused and changes nothing')
  const afterApply = await snapshotRows(db)
  await expectError('second run aborts with a clear reason', applyBundle(db), 'already exists')
  ok('state unchanged after refused re-run', (await snapshotRows(db)) === afterApply)

  console.log('5. behaviour through the API roles')
  await db.exec(`insert into auth.users (id, email) values ('${CLIENT_ID}', 'client@bullion.test')`)
  await expectError(
    'anon cannot call get_my_access',
    asUser(db, 'anon', '', () => db.query('select * from public.get_my_access()')),
    'permission denied',
  )
  await expectError(
    'non-admin cannot call admin_get_client',
    asUser(db, 'authenticated', CLIENT_ID, () => db.query(`select * from public.admin_get_client('${ADMIN_ID}')`)),
    'forbidden',
  )
  await expectError(
    'authenticated cannot write licenses directly',
    asUser(db, 'authenticated', ADMIN_ID, () => db.query(`update public.licenses set status = 'active'`)),
    'permission denied',
  )
  const metrics = await asUser(db, 'authenticated', ADMIN_ID, () => db.query('select * from public.admin_license_metrics()'))
  ok('admin sees metrics for 2 clients', Number(metrics.rows[0].total_clients) === 2, JSON.stringify(metrics.rows[0]))
  const request = await asUser(db, 'authenticated', CLIENT_ID, () =>
    db.query(`select * from public.request_plan_access(array['BTC','ETH'], array[2], 'launch test')`),
  )
  ok('client can create an access request', request.rows[0].status === 'pending')
  await asUser(db, 'authenticated', ADMIN_ID, () =>
    db.query(`select * from public.admin_review_request($1, 'approve', 'ok', true, true, 30)`, [request.rows[0].id]),
  )
  const mine = await asUser(db, 'authenticated', CLIENT_ID, () => db.query('select * from public.get_my_access()'))
  ok('approved client has active access with requested networks', mine.rows[0].access_state === 'active' && mine.rows[0].networks.join() === 'BTC,ETH', JSON.stringify(mine.rows[0]))
  const audit = await db.query('select count(*)::int as n from public.admin_license_audit')
  ok('license activation was audited', audit.rows[0].n === 1)
  const clientLicenseVisible = await asUser(db, 'authenticated', CLIENT_ID, () => db.query('select count(*)::int as n from public.licenses'))
  ok('client only sees their own license row', clientLicenseVisible.rows[0].n === 1)
  await expectError(
    'additive rollback refuses once the new tables hold data',
    db.exec(`begin; ${rollbackSql}`).finally(() => db.exec('rollback;')),
    'rollback refused',
  )

  console.log('6. unexpected Production shapes abort before any change')
  db = await newProductionLikeDb()
  await db.exec('drop index public.licenses_one_active_per_user_idx')
  await expectError('missing unique active index aborts', applyBundle(db), 'unique partial index')
  db = await newProductionLikeDb()
  await db.exec('alter table public.licenses drop constraint licenses_status_check')
  await expectError('missing status check aborts', applyBundle(db), 'status check')
  db = await newProductionLikeDb()
  await db.exec('drop policy licenses_select_own on public.licenses')
  await expectError('missing own-row policy aborts', applyBundle(db), 'licenses_select_own')
  db = await newProductionLikeDb()
  await db.exec('create table public.access_requests (id uuid primary key)')
  await expectError('pre-existing new table aborts', applyBundle(db), 'access_requests already exists')
  ok('nothing changed after aborted runs', (await db.query(`select count(*)::int as n from pg_attribute where attrelid = 'public.licenses'::regclass and attname = 'plan' and not attisdropped`)).rows[0].n === 0)

  console.log('7. additive rollback restores the original shape when new tables are empty')
  db = await newProductionLikeDb()
  const original = await snapshotRows(db)
  await applyBundle(db)
  await db.exec(`begin; ${rollbackSql}; commit;`)
  const gone = await db.query(`select to_regclass('public.access_requests') as a, to_regclass('public.client_entitlements') as c, to_regclass('public.admin_license_audit') as l, to_regclass('public.admin_config_audit') as g, (select count(*)::int from pg_attribute where attrelid = 'public.licenses'::regclass and attname = 'plan' and not attisdropped) as plan`)
  ok('new tables and plan column removed', Object.values(gone.rows[0]).every((v) => v === null || v === 0))
  ok('rows identical to the original after rollback', (await snapshotRows(db)) === original)

  console.log(`\n${passed} checks passed, ${failures.length} failed`)
  if (failures.length > 0) {
    console.log(failures.join('\n'))
    process.exit(1)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
