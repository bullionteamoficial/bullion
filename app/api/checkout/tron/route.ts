// Old tabs must never issue another transfer or retrieve reusable addresses.
// The scheduled monitors still reconcile in-flight transfers independently.
export const dynamic = 'force-dynamic'

export function GET() {
  return Response.json({ error: 'checkout_retired', provider: 'NOWPayments' }, {
    status: 410,
    headers: { 'Cache-Control': 'no-store' },
  })
}

export function POST() {
  return GET()
}
