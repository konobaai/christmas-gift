const sleigh = [
  '    *   _o_',
  '  +    /|__\\_     /)   /)      /)   /)',
  '       (____)---(o_>-(o_>----(o_>-(o_>',
  '        \\__/      //   //      //   //',
]

export const giftX = 0.79
export const groundY = 0.88

function fallingGift(ctx, x, y) {
  ctx.fillStyle = '#af5560'
  ctx.fillRect(x - 14, y - 10, 28, 21)
  ctx.fillStyle = '#d97c83'
  ctx.fillRect(x - 16, y - 11, 32, 6)
  ctx.fillStyle = '#ffdb91'
  ctx.fillRect(x - 2, y - 11, 4, 22)
  ctx.font = 'bold 16px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText('∞', x, y - 9)
}

export function drawDelivery(ctx, width, height, elapsed) {
  const flight = elapsed - 650
  const fontSize = Math.min(11, width / 31)
  const start = -25 * fontSize
  const speed = (width - start + fontSize * 5) / 4300
  const x = start + flight * speed
  const releaseX = width * giftX - Math.min(48, width * 0.11)
  const release = (releaseX - start) / speed
  const flightY = time => height * (0.095 + Math.sin(time / 840) * 0.026)

  if (flight >= 0 && flight <= 4300) {
    ctx.fillStyle = '#ffe3aa'
    ctx.font = `${fontSize}px ui-monospace, Menlo, monospace`
    ctx.textAlign = 'left'
    sleigh.forEach((line, row) => ctx.fillText(line, x - fontSize * 5, flightY(flight) + row * fontSize))
  }

  const drop = (flight - release) / 1000
  if (drop < 0) return false
  if (drop > 1) return true

  const descent = Math.min(1, drop / 0.78)
  const bounce = Math.max(0, Math.sin((drop - 0.78) / 0.22 * Math.PI)) * (drop > 0.78 ? 8 : 0)
  const startY = flightY(release) + fontSize * 3
  const y = startY + (height * groundY - 10 - startY) * descent ** 2 - bounce
  fallingGift(ctx, releaseX + (width * giftX - releaseX) * descent, y)
  return false
}
