import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  authorizedFirstMonth,
  authorizedRenewal,
  checkAmount,
  commercialSnapshot,
  normalizeTelegramHandle,
  parseAmount,
  sanitizeUtm,
} from '../lib/commercial'

const ALL = ['BTC', 'ETH', 'SOL', 'LTC', 'DOGE', 'XMR']

describe('commercialSnapshot', () => {
  it('quotes a single Network with Welcome at 49 then 99', () => {
    const s = commercialSnapshot(['BTC'], [], true)
    assert.deepEqual([s.licenseType, s.welcome, s.initialPrice, s.renewalPrice, s.pricePending], ['network', true, 49, 99, false])
  })

  it('does not apply Welcome to two Networks or Multi-Chain', () => {
    assert.equal(commercialSnapshot(['BTC', 'ETH'], [], true).welcome, true)
    assert.equal(commercialSnapshot(ALL, [], true).welcome, false)
    assert.equal(commercialSnapshot(ALL, [], true).initialPrice, 495)
    assert.equal(commercialSnapshot(ALL, [], true).licenseType, 'multi_chain')
  })

  it('marks x4 as pending without inventing a price', () => {
    const s = commercialSnapshot(['BTC'], [4], false)
    assert.equal(s.pricePending, true)
  })

  it('prices x2 only for a single Network', () => {
    assert.equal(commercialSnapshot(['BTC'], [2], false).initialPrice, 198)
    assert.equal(commercialSnapshot(['BTC'], [2], false).pricePending, false)
    assert.equal(commercialSnapshot(ALL, [2], false).pricePending, true)
  })
})

describe('authorized amounts', () => {
  it('uses 49 only when Welcome was approved', () => {
    assert.deepEqual(authorizedFirstMonth(['BTC'], [], true), { kind: 'fixed', amount: 49, welcomeApplied: true })
    assert.deepEqual(authorizedFirstMonth(['BTC'], [], false), { kind: 'fixed', amount: 99, welcomeApplied: false })
  })

  it('requires a manual amount for quoted Powers', () => {
    assert.equal(authorizedFirstMonth(['BTC'], [8], false).kind, 'manual')
    assert.equal(authorizedRenewal(['BTC'], [12]).kind, 'manual')
  })

  it('never applies Welcome to a renewal', () => {
    assert.deepEqual(authorizedRenewal(['BTC'], []), { kind: 'fixed', amount: 99 })
  })

  it('rejects a submitted amount that differs from the fixed price', () => {
    const fixed = authorizedFirstMonth(['BTC'], [], false)
    assert.deepEqual(checkAmount(fixed, 49), { ok: false, reason: 'price_mismatch' })
    assert.deepEqual(checkAmount(fixed, 99), { ok: true, amount: 99 })
    assert.deepEqual(checkAmount(fixed, null), { ok: true, amount: 99 })
  })

  it('demands an amount when the price is not defined', () => {
    const manual = authorizedFirstMonth(['BTC'], [4], false)
    assert.deepEqual(checkAmount(manual, null), { ok: false, reason: 'amount_required' })
    assert.deepEqual(checkAmount(manual, -5), { ok: false, reason: 'amount_required' })
    assert.deepEqual(checkAmount(manual, 250.456), { ok: true, amount: 250.46 })
  })
})

describe('input hygiene', () => {
  it('normalizes Telegram handles', () => {
    assert.equal(normalizeTelegramHandle('@bullion_team'), '@bullion_team')
    assert.equal(normalizeTelegramHandle('https://t.me/bullion_team'), '@bullion_team')
    assert.equal(normalizeTelegramHandle('abc'), null)
    assert.equal(normalizeTelegramHandle('bad handle!'), null)
  })

  it('keeps only plain campaign tokens', () => {
    assert.deepEqual(sanitizeUtm({ utm_source: 'instagram', utm_campaign: 'nov-welcome', utm_content: '<script>' }), {
      utm_source: 'instagram',
      utm_campaign: 'nov-welcome',
    })
  })

  it('parses amounts with comma or dot', () => {
    assert.equal(parseAmount('49,5'), 49.5)
    assert.equal(parseAmount(''), null)
    assert.equal(parseAmount('abc'), null)
  })
})
