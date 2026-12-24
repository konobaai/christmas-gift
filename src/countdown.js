const hour = 3_600_000
const japan = 9 * hour // JST is UTC+9 all year

export function countdown(now) {
  const year = new Date(now + japan).getUTCFullYear()
  const left = Date.UTC(year, 11, 25) - japan - now
  if (left <= 0) return 'Merry Christmas!'

  const seconds = Math.ceil(left / 1000)
  const pad = value => String(value % 60).padStart(2, '0')
  return `${Math.floor(seconds / 3600)}:${pad(Math.floor(seconds / 60))}:${pad(seconds)}`
}
