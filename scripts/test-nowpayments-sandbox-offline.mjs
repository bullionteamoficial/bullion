// Offline-only regression tests. All HTTP is intercepted; no provider requests occur.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

function run(file, mode, scenario = 'success', key = true) {
  const mock = `
    import assert from 'node:assert/strict';
    let id;
    globalThis.fetch = async (url, opts) => {
      assert.equal(new URL(url).origin, 'https://api-sandbox.nowpayments.io');
      assert.equal(opts.redirect, 'error');
      if (${JSON.stringify(mode)} === 'no-request') throw Error('unexpected network request');
      if (${JSON.stringify(mode)} === 'http-error') return { ok: false, status: 503 };
      if (url.endsWith('/status')) {
        assert.equal(opts.method, 'GET');
        return { ok: true, json: async () => ({message: 'OK'}) };
      }
      assert.equal(opts.headers['x-api-key'], 'offline-fake-key');
      if (opts.method === 'POST') {
        assert.equal(url, 'https://api-sandbox.nowpayments.io/v1/payment');
        const body = JSON.parse(opts.body);
        assert.match(body.order_id, /^sandbox-only-/);
        assert.equal(body.case, ${JSON.stringify(scenario)});
        assert.equal('ipn_callback_url' in body, false);
        id = body.order_id;
        return { ok: true, json: async () => ({payment_id: 123, order_id: id}) };
      }
      assert.equal(url, 'https://api-sandbox.nowpayments.io/v1/payment/123');
      assert.equal(opts.method, 'GET');
      return { ok: true, json: async () => ({payment_id: 123, order_id: ${JSON.stringify(mode)} === 'wrong-id' ? 'different' : id, payment_status: ${JSON.stringify(mode)} === 'wrong-status' ? 'failed' : ({success: 'finished', failed: 'failed', partially_paid: 'partially_paid'})[${JSON.stringify(scenario)}]}) };
    };
  `;
  const env = { ...process.env };
  delete env.NOWPAYMENTS_SANDBOX_API_KEY;
  if (key) env.NOWPAYMENTS_SANDBOX_API_KEY = 'offline-fake-key';
  const result = spawnSync(process.execPath, ['--import', `data:text/javascript;base64,${Buffer.from(mock).toString('base64')}`, fileURLToPath(new URL(file, import.meta.url)), scenario], { encoding: 'utf8', env, timeout: 5000 });
  assert.ifError(result.error);
  return { code: result.status, output: result.stdout + result.stderr };
}
const fixture = './nowpayments-sandbox-fixture.mjs';
for (const scenario of ['success', 'failed', 'partially_paid']) {
  test(`offline sandbox fixture: ${scenario}`, () => {
    const r = run(fixture, 'normal', scenario);
    assert.equal(r.code, 0, r.output);
    assert.match(r.output, /Sandbox scenario passed/);
  });
}
test('missing sandbox key stops before request', () => {
  const r = run(fixture, 'no-request', 'success', false);
  assert.equal(r.code, 1);
  assert.match(r.output, /No request was made/);
});
test('wrong fixture identity rejected', () => {
  const r = run(fixture, 'wrong-id');
  assert.equal(r.code, 1);
  assert.match(r.output, /Fixture identity mismatch/);
});
test('wrong terminal state rejected', () => {
  const r = run(fixture, 'wrong-status');
  assert.equal(r.code, 1);
  assert.match(r.output, /Unexpected terminal sandbox status/);
});
test('provider HTTP failure rejected', () => {
  const r = run(fixture, 'http-error');
  assert.equal(r.code, 1);
  assert.match(r.output, /Sandbox HTTP 503/);
});
test('read-only status probe accepts mocked success', () => {
  const r = run('./nowpayments-sandbox-status.mjs', 'normal');
  assert.equal(r.code, 0, r.output);
  assert.match(r.output, /sandbox status: OK/);
});
