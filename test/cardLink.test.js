import assert from 'node:assert/strict'
import { test } from 'node:test'
import { encodeCard, isGlobe, readCard, sceneHash } from '../src/cardLink.js'
import { text } from '../src/christmas.config.js'

const card = { recipient: 'Zoë 🎄', message: 'Snow & stars?\n聖誕快樂 ~~~', signature: 'Your friend' }

test('a personal card survives the link and moving between scenes', () => {
  const code = encodeCard(card)
  assert.match(code, /^[\w-]+$/)
  const globe = sceneHash('globe', `#card=${code}`)
  assert(isGlobe(globe))
  assert.deepEqual(readCard(globe), { ...text, ...card })
  const tree = sceneHash('christmas', globe)
  assert(!isGlobe(tree))
  assert.deepEqual(readCard(tree), { ...text, ...card })
})

test('every text can be changed, and only changes go in the link', () => {
  const korean = Object.fromEntries(Object.keys(text).map(field => [field, `${field} 메리 크리스마스`]))
  assert.deepEqual(readCard(`#card=${encodeCard(korean)}`), korean)
  assert.equal(encodeCard({ ...text, ...card }), encodeCard(card))
})

test('links sent before all text was editable still work', () => {
  const old = btoa(JSON.stringify(['Sam', 'Hello', 'Alex']))
  assert.deepEqual(readCard(`#card=${old}`), { ...text, recipient: 'Sam', message: 'Hello', signature: 'Alex' })
})

test('missing or damaged cards show the public text', () => {
  const cut = `#card=${encodeCard(card).slice(0, -6)}`
  const wrongShape = `#card=${btoa('{"recipient":5,"other":"x"}')}`
  const nothing = `#card=${btoa('null')}`
  for (const hash of ['', '#globe', '#card=', '#card=%%%', cut, wrongShape, nothing]) {
    assert.deepEqual(readCard(hash), text, hash)
  }
  assert.equal(sceneHash('globe', ''), '#globe')
  assert.throws(() => encodeCard({ ...card, message: ' ' }), /"message"/)
  assert.throws(() => encodeCard({ ...card, giftLable: 'Open' }), /"giftLable"/)
})
