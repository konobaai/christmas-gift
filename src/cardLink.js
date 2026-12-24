import { text } from './christmas.config.js'

const firstLinks = ['recipient', 'message', 'signature'] // links sent before all text was editable hold just these, in order

const isText = value => typeof value === 'string' && value.trim() !== ''

export function encodeCard(card) {
  for (const [field, value] of Object.entries(card)) {
    if (!Object.hasOwn(text, field)) throw new TypeError(`"${field}" is not a field the card knows. Check its spelling.`)
    if (!isText(value)) throw new TypeError(`"${field}" needs some text between its quotes.`)
  }
  const changed = Object.entries(card).filter(([field, value]) => value !== text[field])
  const bytes = new TextEncoder().encode(JSON.stringify(Object.fromEntries(changed)))
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

const cardIn = hash => new URLSearchParams(hash.slice(1)).get('card')

export function readCard(hash) {
  const code = cardIn(hash)
  if (!code) return text
  try {
    const binary = atob(code.replaceAll('-', '+').replaceAll('_', '/'))
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0))
    const sent = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
    const card = Array.isArray(sent) ? Object.fromEntries(firstLinks.map((field, index) => [field, sent[index]])) : sent
    return Object.fromEntries(
      Object.entries(text).map(([field, original]) => [field, isText(card[field]) ? card[field] : original]),
    )
  } catch {
    return text
  }
}

export const isGlobe = hash => /^#globe(&|$)/.test(hash)

export function sceneHash(scene, hash) {
  const code = cardIn(hash)
  return code ? `#${scene}&card=${encodeURIComponent(code)}` : `#${scene}`
}
