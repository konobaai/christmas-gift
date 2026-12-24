import assert from 'node:assert/strict'
import { test } from 'node:test'
import { encodeCard, isGlobe, readCard, sceneHash } from '../src/cardLink.js'
import { greeting } from '../src/christmas.config.js'

const card = { recipient: 'Zoë 🎄', message: 'Snow & stars?\n聖誕快樂 ~~~', signature: 'Your friend' }

test('a personal card survives the link and moving between scenes', () => {
  const code = encodeCard(card)
  assert.match(code, /^[\w-]+$/)
  const globe = sceneHash('globe', `#card=${code}`)
  assert(isGlobe(globe))
  assert.deepEqual(readCard(globe), card)
  const tree = sceneHash('christmas', globe)
  assert(!isGlobe(tree))
  assert.deepEqual(readCard(tree), card)
})

test('missing or damaged cards show the public greeting', () => {
  const cut = `#card=${encodeCard(card).slice(0, -6)}`
  const wrongShape = `#card=${btoa('{"recipient":"x"}')}`
  const nothing = `#card=${btoa('null')}`
  for (const hash of ['', '#globe', '#card=', '#card=%%%', cut, wrongShape, nothing]) {
    assert.equal(readCard(hash), greeting, hash)
  }
  assert.equal(sceneHash('globe', ''), '#globe')
  assert.throws(() => encodeCard({ ...card, message: ' ' }), TypeError)
})
