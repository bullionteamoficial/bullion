const assert = require('node:assert/strict')
const fs = require('node:fs')
const test = require('node:test')

const read = (path) => fs.readFileSync(path, 'utf8')

test('security headers and private routes disable caching', () => {
  const config = read('next.config.mjs')
  for (const header of ['X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Permissions-Policy', 'Strict-Transport-Security']) {
    assert.ok(config.includes(header), `Missing ${header}`)
  }
  for (const route of ['/dashboard/:path*', '/admin/:path*', '/auth/callback', '/update-password']) {
    assert.ok(config.includes(`source: '${route}'`), `Missing cache policy for ${route}`)
  }
  assert.ok(config.includes('private, no-store, max-age=0'))
})

test('admin mutations verify server-side admin status', () => {
  const actions = read('app/admin/actions.ts')
  const functions = [...actions.matchAll(/export async function \w+\(formData: FormData\) \{([\s\S]*?)(?=\nexport async function |$)/g)]
  assert.ok(functions.length >= 5)
  for (const match of functions) assert.ok(match[1].includes('await requireAdmin()'), `Missing admin check in ${match[0].slice(0, 90)}`)
})

test('recovery callback handles failed code exchange and rejects unsafe destinations', () => {
  const callback = read('app/auth/callback/route.ts')
  assert.ok(callback.includes('safeNextPath'))
  assert.ok(callback.includes("value.startsWith('//')"))
  assert.ok(callback.includes('if (error)'))
  assert.ok(callback.includes("next === '/update-password'"))
})

test('password updates require an authenticated user', () => {
  const update = read('app/update-password/page.tsx')
  assert.ok(update.includes('supabase.auth.getUser()'))
  assert.ok(update.includes('if (sessionError || !user)'))
  assert.ok(update.includes('supabase.auth.updateUser({ password })'))
})
