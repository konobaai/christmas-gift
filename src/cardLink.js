import { text } from './christmas.config.js'

const firstLinks = ['recipient', 'message', 'signature'] // links sent before all text was editable hold just these, in order

const isText = value => typeof value === 'string' && value.trim() !== ''

const toCode = bytes =>
  btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')

const toBytes = code =>
  Uint8Array.from(atob(code.replaceAll('-', '+').replaceAll('_', '/')), character => character.charCodeAt(0))

function pack(card) {
  for (const [field, value] of Object.entries(card)) {
    if (!Object.hasOwn(text, field)) throw new TypeError(`"${field}" is not a field the card knows. Check its spelling.`)
    if (!isText(value)) throw new TypeError(`"${field}" needs some text between its quotes.`)
  }
  if (!Number.isFinite(Number(card.timerHoursAheadOfUtc ?? 0))) throw new TypeError('"timerHoursAheadOfUtc" needs a number, such as "9".')
  const changed = Object.entries(card).filter(([field, value]) => value !== text[field])
  return new TextEncoder().encode(JSON.stringify(Object.fromEntries(changed)))
}

function unpack(bytes) {
  const sent = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  const card = Array.isArray(sent) ? Object.fromEntries(firstLinks.map((field, index) => [field, sent[index]])) : sent
  return Object.fromEntries(
    Object.entries(text).map(([field, original]) => [field, isText(card[field]) ? card[field] : original]),
  )
}

const param = (hash, name) => new URLSearchParams(hash.slice(1)).get(name)

// Long links (#card=) hold the text itself.
export const encodeCard = card => toCode(pack(card))

export function readCard(hash) {
  const code = param(hash, 'card')
  if (!code) return text
  try {
    return unpack(toBytes(code))
  } catch {
    return text
  }
}

// Short links (#some-word) hold only the word that unlocks an encrypted file in public/cards.
const scenes = ['globe', 'christmas']
const isWord = value => /^[\w-]{4,}$/.test(value) && !scenes.includes(value)

export function wordIn(hash) {
  const word = (param(hash, 'word') ?? hash.slice(1)).toLowerCase()
  return isWord(word) ? word : null
}

// The slow derivation makes guessing words against the public files expensive. The file name comes from it too.
async function unlock(word) {
  const encode = value => new TextEncoder().encode(value)
  const base = await crypto.subtle.importKey('raw', encode(word), 'PBKDF2', false, ['deriveBits'])
  const settings = { name: 'PBKDF2', hash: 'SHA-256', salt: encode('christmas-gift'), iterations: 600_000 }
  const bytes = new Uint8Array(await crypto.subtle.deriveBits(settings, base, 256))
  const name = Array.from(bytes.slice(16, 28), byte => byte.toString(16).padStart(2, '0')).join('')
  return {
    key: await crypto.subtle.importKey('raw', bytes.slice(0, 16), 'AES-GCM', false, ['encrypt', 'decrypt']),
    path: `cards/${name}.bin`,
  }
}

export async function lockCard(card, word) {
  if (wordIn(`#${word}`) !== word) throw new TypeError('pick a link word of 4 or more lowercase letters, numbers or dashes.')
  const { key, path } = await unlock(word)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const locked = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, pack(card))
  return { path, data: new Uint8Array([...iv, ...new Uint8Array(locked)]) }
}

export async function openCard(word) {
  try {
    const { key, path } = await unlock(word)
    const response = await fetch(path, { cache: 'no-cache', signal: AbortSignal.timeout(8000) })
    if (!response.ok) throw new Error(`The card file answered ${response.status}.`)
    const data = new Uint8Array(await response.arrayBuffer())
    const opened = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, key, data.slice(12))
    return unpack(new Uint8Array(opened))
  } catch (error) {
    console.error('Could not open the private card, so the public one is shown.', error)
    return null
  }
}

export const isGlobe = hash => /^#globe(&|$)/.test(hash)

export function sceneHash(scene, hash) {
  const word = wordIn(hash)
  const code = param(hash, 'card')
  if (word) return `#${scene}&word=${word}`
  return code ? `#${scene}&card=${encodeURIComponent(code)}` : `#${scene}`
}
