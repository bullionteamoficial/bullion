import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = (path: string) => readFileSync(path, 'utf8')

test('BEP20 monitor avoids redundant scans but retains periodic provider checks', () => {
  const source = read('lib/crypto/scan-orders.ts')
  const orderRead = source.indexOf(".from('crypto_checkout_orders')")
  const chainRead = source.indexOf('const head = await assertBscMainnet()')
  assert.ok(orderRead > -1 && chainRead > orderRead)
  assert.match(source, /if \(!orders\?\.length\)/)
  assert.match(source, /assertPaymentRpcReady\(\)/)
  assert.match(source, /SCAN_BATCH_BLOCKS = 100n/)
  assert.match(source, /if \(!paid\)/)
  assert.match(source, /scan_cursor:Number\(end\+1n\)/)
})

test('RPC fails closed and reports sanitized method and numeric provider errors', () => {
  const source = read('lib/crypto/server.ts')
  assert.match(source, /code === -32005/)
  assert.match(source, /\[429, 502, 503, 504\]/)
  assert.match(source, /Blockchain RPC returned error/)
  assert.match(source, /Blockchain RPC unavailable/)
  assert.doesNotMatch(source, /console\.(?:log|error)\(.*(?:url|body\.error\.message)/)
})

test('BEP20 cron reconciles only very stale unpaid orders without disrupting payment scans', () => {
  const source = read('lib/crypto/scan-orders.ts')
  const reconciliation = source.indexOf(".update({status:'expired'})")
  const orderRead = source.indexOf(".select('id,receive_address_id,amount_usdt")
  assert.ok(reconciliation > -1 && orderRead > reconciliation)
  assert.match(source, /const graceCutoff = new Date\(Date\.now\(\)-72\*60\*60\*1000\)/)
  assert.match(source, /\.eq\('status','awaiting_payment'\)/)
  assert.match(source, /\.lt\('expires_at',graceCutoff\)/)
  assert.match(source, /\.is\('tx_hash',null\)/)
  assert.match(source, /\.is\('paid_at',null\)/)
  assert.match(source, /\.gte\('expires_at',graceCutoff\)/)
  assert.match(source, /staleExpired = staleOrders\?\.length \?\? 0/)
})
