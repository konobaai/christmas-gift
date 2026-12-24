import assert from 'node:assert/strict'
import { test } from 'node:test'
import { encodeCard, isGlobe, lockCard, openCard, readCard, sceneHash, wordIn } from '../src/cardLink.js'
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
  const korean = {
    ...Object.fromEntries(Object.keys(text).map(field => [field, `${field} 메리 크리스마스`])),
    timerHoursAheadOfUtc: '7',
  }
  assert.deepEqual(readCard(`#card=${encodeCard(korean)}`), korean)
  assert.equal(encodeCard({ ...text, ...card }), encodeCard(card))
  assert.throws(() => encodeCard({ timerHoursAheadOfUtc: 'Vietnam' }), TypeError)
})

test('links sent before all text was editable still work', () => {
  const old = btoa(JSON.stringify(['Sam', 'Hello', 'Alex']))
  assert.deepEqual(readCard(`#card=${old}`), { ...text, recipient: 'Sam', message: 'Hello', signature: 'Alex' })
})

test('a short link opens its encrypted card and nothing else does', async t => {
  t.mock.method(console, 'error', () => {})
  const { path, data } = await lockCard(card, 'snowy-day')
  const files = { [path]: data }
  t.mock.method(globalThis, 'fetch', async asked => new Response(files[asked], { status: files[asked] ? 200 : 404 }))

  assert(!path.includes('snowy') && !Buffer.from(data).includes(card.signature))
  assert.deepEqual(await openCard('snowy-day'), { ...text, ...card })
  assert.equal(await openCard('rainy-day'), null)
  files[(await lockCard(card, 'rainy-day')).path] = data
  assert.equal(await openCard('rainy-day'), null)

  const globe = sceneHash('globe', '#Snowy-Day')
  assert(isGlobe(globe))
  assert.equal(wordIn(globe), 'snowy-day')
  assert.equal(wordIn(sceneHash('christmas', globe)), 'snowy-day')
  for (const hash of ['', '#globe', '#christmas', `#card=${encodeCard(card)}`]) assert.equal(wordIn(hash), null)
  for (const word of ['', 'abc', 'globe', 'has space']) await assert.rejects(lockCard(card, word), TypeError)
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
