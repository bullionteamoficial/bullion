import { requireAdmin } from '@/lib/supabase/admin'
import { createSandboxPayment, getSandboxStatus, isSandboxCase, sandboxEnabled } from '@/lib/crypto/nowpayments-sandbox'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(request: Request) {
  if (!sandboxEnabled(process.env)) return reply({ error: 'not_found' }, 404)
  await requireAdmin()
  try {
    const raw = await request.text()
    if (raw.length > 512) return reply({ error: 'invalid_fixture' }, 400)
    const body = JSON.parse(raw)
    if (!body || typeof body !== 'object' || Array.isArray(body) ||
        Object.keys(body).some(k => k !== 'scenario') || !isSandboxCase(body.scenario)) {
      return reply({ error: 'invalid_fixture' }, 400)
    }
    return reply(await createSandboxPayment(process.env, body.scenario), 201)
  } catch {
    return reply({ error: 'sandbox_not_ready' }, 503)
  }
}

export async function GET(request: Request) {
  if (!sandboxEnabled(process.env)) return reply({ error: 'not_found' }, 404)
  await requireAdmin()
  const params = new URL(request.url).searchParams
  try {
    return reply(await getSandboxStatus(process.env, params.get('orderId') ?? '', params.get('paymentId') ?? ''))
  } catch {
    return reply({ error: 'sandbox_not_ready' }, 503)
  }
}
