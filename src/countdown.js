const hour = 3_600_000

export function countdown(now, hoursAheadOfUtc) {
  const zone = hoursAheadOfUtc * hour
  const year = new Date(now + zone).getUTCFullYear()
  const left = Date.UTC(year, 11, 25) - zone - now
  if (left <= 0) return null

  const seconds = Math.ceil(left / 1000)
  const pad = value => String(value % 60).padStart(2, '0')
  return `${Math.floor(seconds / 3600)}:${pad(Math.floor(seconds / 60))}:${pad(seconds)}`
}
