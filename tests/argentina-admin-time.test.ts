import assert from 'node:assert/strict'
import test from 'node:test'
import { argentinaCalendarDate, formatDate, formatDateTime } from '../lib/control-center-shared'

test('admin timestamps show Argentina time instead of UTC or server local time', () => {
  const rendered = formatDateTime('2026-11-06T02:30:00.000Z')
  assert.match(rendered, /05/)
  assert.match(rendered, /23:30/)
  assert.match(rendered, /ARG/)
})

test('admin date-only values retain their calendar day', () => {
  assert.match(formatDate('2026-11-06'), /06/)
  assert.match(formatDate('2026-11-06'), /nov/)
})

test('Argentina calendar date is stable around UTC midnight', () => {
  assert.equal(argentinaCalendarDate(new Date('2026-11-06T02:30:00Z')), '2026-11-05')
  assert.equal(argentinaCalendarDate(new Date('2026-11-06T04:00:00Z')), '2026-11-06')
})
