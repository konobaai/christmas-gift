import assert from 'node:assert/strict'
import { test } from 'node:test'
import { countdown } from '../src/countdown.js'

const at = time => countdown(Date.parse(`${time}+09:00`))

test('counts down to Christmas in Japan, then stays merry until the new year', () => {
  assert.equal(at('2026-12-23T22:00:00'), 'D-2 · 26h 0m left')
  assert.equal(at('2026-12-24T00:00:00'), 'D-1 · 24h 0m left')
  assert.equal(at('2026-12-24T22:36:00'), 'D-1 · 1h 24m left')
  assert.equal(at('2026-12-24T23:59:59'), 'D-1 · 1m left')
  assert.equal(at('2026-12-25T00:00:00'), 'Merry Christmas!')
  assert.equal(at('2026-12-31T23:59:59'), 'Merry Christmas!')
  assert.equal(at('2027-01-01T00:00:00'), 'D-358 · 8592h 0m left')
})
