import { sandboxEnabled, verifySandboxNotification } from '@/lib/crypto/nowpayments-sandbox'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(request: Request) {
  if (!sandboxEnabled(process.env)) return reply({ error: 'not_found' }, 404)
  try {
    const raw = await request.text()
    if (raw.length > 16_384) return reply({ error: 'invalid_fixture' }, 400)
    if (!verifySandboxNotification(process.env, JSON.parse(raw), request.headers.get('x-nowpayments-sig'))) {
      return reply({ error: 'invalid_fixture_signature' }, 401)
    }
    // Authenticated sandbox observation ONLY. No database, real payment, entitlement or credit.
    return reply({ accepted: true, mode: 'sandbox-only' })
  } catch {
    return reply({ error: 'invalid_fixture' }, 400)
  }
}
