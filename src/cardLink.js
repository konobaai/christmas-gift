import { greeting } from './christmas.config.js'

const fields = ['recipient', 'message', 'signature']

export function encodeCard(card) {
  if (!fields.every(field => typeof card?.[field] === 'string' && card[field].trim())) {
    throw new TypeError(`A card needs text for ${fields.join(', ')}.`)
  }
  const bytes = new TextEncoder().encode(JSON.stringify(fields.map(field => card[field])))
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

const cardIn = hash => new URLSearchParams(hash.slice(1)).get('card')

export function readCard(hash) {
  const code = cardIn(hash)
  if (!code) return greeting
  try {
    const binary = atob(code.replaceAll('-', '+').replaceAll('_', '/'))
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0))
    const values = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
    const card = Object.fromEntries(fields.map((field, index) => [field, values[index]]))
    encodeCard(card)
    return card
  } catch {
    return greeting
  }
}

export const isGlobe = hash => /^#globe(&|$)/.test(hash)

export function sceneHash(scene, hash) {
  const code = cardIn(hash)
  return code ? `#${scene}&card=${encodeURIComponent(code)}` : `#${scene}`
}
