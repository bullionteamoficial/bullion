// Read-only developer diagnostic. Never calls a live or payment-creation endpoint.
// Run manually: node scripts/nowpayments-sandbox-status.mjs
const url = 'https://api-sandbox.nowpayments.io/v1/status'
try {
  const response = await fetch(url, {
    method: 'GET',
    redirect: 'error',
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error(`Sandbox status HTTP ${response.status}`)
  const body = await response.json()
  if (body?.message !== 'OK') throw new Error('Unexpected sandbox status response')
  console.log('NOWPayments sandbox status: OK (no funds or orders involved)')
} catch (error) {
  console.error('NOWPayments sandbox status unavailable:', error instanceof Error ? error.message : 'Unknown error')
  process.exitCode = 1
}
