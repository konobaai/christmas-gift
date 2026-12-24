import { readFileSync } from 'node:fs'
import { encodeCard } from '../src/cardLink.js'

try {
  const card = JSON.parse(readFileSync(new URL('../greeting.local.json', import.meta.url), 'utf8'))
  console.log(`https://konobaai.github.io/christmas-gift/#card=${encodeCard(card)}`)
} catch (error) {
  console.error(`Could not make a link from greeting.local.json: ${error.message}`)
  process.exitCode = 1
}
