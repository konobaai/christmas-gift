import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { encodeCard, lockCard } from '../src/cardLink.js'

const site = 'https://konobaai.github.io/christmas-gift/'
process.chdir(`${import.meta.dirname}/..`)

async function shortLink(card, word) {
  const { path, data } = await lockCard(card, word)
  const link = `${site}#${word}`
  const file = `public/${path}`
  mkdirSync('public/cards', { recursive: true })
  writeFileSync(file, data)

  const git = (...args) => execFileSync('git', args, { stdio: ['ignore', 'ignore', 'inherit'] })
  git('add', file)
  git('commit', '-m', 'Add a private card', '--', file)
  git('push', 'origin', 'main')

  console.error('Publishing the encrypted card. This takes about a minute…')
  for (let tries = 0; tries < 60; tries += 1) {
    const response = await fetch(`${site}${path}?${Date.now()}`).catch(() => null)
    if (response?.ok && Buffer.from(data).equals(Buffer.from(await response.arrayBuffer()))) return link
    await wait(3000)
  }
  throw new Error(`the card is not live yet. Check the Actions tab on GitHub. This link works once it finishes: ${link}`)
}

try {
  const card = JSON.parse(readFileSync('greeting.local.json', 'utf8'))
  console.log(process.argv[2] === '--short' ? await shortLink(card, process.argv[3] ?? '') : `${site}#card=${encodeCard(card)}`)
} catch (error) {
  console.error(`Could not make a link from greeting.local.json: ${error.message}`)
  process.exitCode = 1
}
