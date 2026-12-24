import assert from 'node:assert/strict'
import { test } from 'node:test'
import { text } from '../src/christmas.config.js'
import { countdown } from '../src/countdown.js'

const at = time => countdown(Date.parse(`${time}+09:00`), Number(text.timerHoursAheadOfUtc))

test('counts down to Christmas in Japan, then stops until the new year', () => {
  assert.equal(at('2026-12-23T22:00:00'), '26:00:00')
  assert.equal(at('2026-12-24T22:33:36'), '1:26:24')
  assert.equal(at('2026-12-24T23:59:59'), '0:00:01')
  assert.equal(at('2026-12-25T00:00:00'), null)
  assert.equal(at('2026-12-31T23:59:59'), null)
  assert.equal(at('2027-01-01T00:00:00'), '8592:00:00')
})

test('a card can count down to midnight in Vietnam, two hours after Japan', () => {
  const vietnam = time => countdown(Date.parse(`${time}+07:00`), 7)
  assert.equal(countdown(Date.parse('2026-12-24T23:30:00+09:00'), 7), '2:30:00')
  assert.equal(countdown(Date.parse('2026-12-25T00:00:00+09:00'), 7), '2:00:00')
  assert.equal(vietnam('2026-12-24T23:59:59'), '0:00:01')
  assert.equal(vietnam('2026-12-25T00:00:00'), null)
  assert.equal(vietnam('2027-01-01T00:00:00'), '8592:00:00')
})
