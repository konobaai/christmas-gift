import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { encodeCard, lockCard } from '../src/cardLink.js'

const site = 'https://konobaai.github.io/christmas-gift/'
process.chdir(`${import.meta.dirname}/..`)

const read = file => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    throw new Error(`${file}: ${error.message}`)
  }
}

async function shortLinks(words) {
  if (!words.length) throw new Error('add a link word, such as npm run short-link snowy-day')
  // Lock every card before writing any, so a mistake in one publishes none.
  const cards = await Promise.all(words.map(async word => {
    const own = `${word}.local.json`
    const source = existsSync(own) ? own : 'greeting.local.json'
    console.error(`#${word} uses ${source}`)
    return { word, ...await lockCard(read(source), word) }
  }))

  mkdirSync('public/cards', { recursive: true })
  for (const { path, data } of cards) writeFileSync(`public/${path}`, data)

  const files = cards.map(({ path }) => `public/${path}`)
  const git = (...args) => execFileSync('git', args, { stdio: ['ignore', 'ignore', 'inherit'] })
  git('add', ...files)
  git('commit', '-m', 'Add a private card', '--', ...files)
  git('push', 'origin', 'main')

  const links = words.map(word => `${site}#${word}`).join('\n')
  const isLive = async ({ path, data }) => {
    const response = await fetch(`${site}${path}?${Date.now()}`).catch(() => null)
    return Boolean(response?.ok) && Buffer.from(data).equals(Buffer.from(await response.arrayBuffer()))
  }
  console.error('Publishing. This takes about a minute…')
  for (let tries = 0; tries < 60; tries += 1) {
    if ((await Promise.all(cards.map(isLive))).every(Boolean)) return links
    await wait(3000)
  }
  throw new Error(`not live yet. Check the Actions tab on GitHub. These links work once it finishes:\n${links}`)
}

try {
  const [mode, ...words] = process.argv.slice(2)
  console.log(mode === '--short' ? await shortLinks(words) : `${site}#card=${encodeCard(read('greeting.local.json'))}`)
} catch (error) {
  console.error(`Could not make a link. ${error.message}`)
  process.exitCode = 1
}
