import assert from 'node:assert/strict'
import { test } from 'node:test'
import { countdown } from '../src/countdown.js'

const at = time => countdown(Date.parse(`${time}+09:00`))

test('counts down to Christmas in Japan, then stays merry until the new year', () => {
  assert.equal(at('2026-12-23T22:00:00'), '26:00:00')
  assert.equal(at('2026-12-24T22:33:36'), '1:26:24')
  assert.equal(at('2026-12-24T23:59:59'), '0:00:01')
  assert.equal(at('2026-12-25T00:00:00'), 'Merry Christmas!')
  assert.equal(at('2026-12-31T23:59:59'), 'Merry Christmas!')
  assert.equal(at('2027-01-01T00:00:00'), '8592:00:00')
})
