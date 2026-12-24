const hour = 3_600_000
const japan = 9 * hour // JST is UTC+9 all year

export function countdown(now) {
  const year = new Date(now + japan).getUTCFullYear()
  const left = Date.UTC(year, 11, 25) - japan - now
  if (left <= 0) return 'Merry Christmas!'

  const minutes = Math.ceil(left / 60_000)
  const hours = Math.floor(minutes / 60)
  return `D-${Math.ceil(left / (24 * hour))} · ${hours ? `${hours}h ` : ''}${minutes % 60}m left`
}
