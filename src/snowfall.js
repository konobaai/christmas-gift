export function snowfall(ctx, width, height) {
  const count = Math.min(220, Math.max(72, Math.round(width * height / 3400)))
  const flakes = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 0.45 + Math.random() * 1.3,
    phase: Math.random() * Math.PI * 2,
  }))
  const stars = Array.from({ length: Math.round(count * 0.6) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
  }))
  const start = performance.now()

  return (now, reduced) => {
    const elapsed = reduced ? 0 : now - start
    ctx.clearRect(0, 0, width, height)
    for (const [index, star] of stars.entries()) {
      const bright = index % 13 === 0
      ctx.fillStyle = bright ? '#e8dcad80' : '#add1d74d'
      if (bright) {
        ctx.fillRect(star.x - 2, star.y, 5, 1)
        ctx.fillRect(star.x, star.y - 2, 1, 5)
      } else {
        ctx.fillRect(star.x, star.y, 1, 1)
      }
    }

    for (const flake of flakes) {
      const y = (flake.y + elapsed * flake.radius * 0.02) % height
      const x = flake.x + Math.sin(elapsed / 2300 + flake.phase) * 14
      ctx.fillStyle = flake.radius > 1.25 ? '#d3e8ff8c' : '#adc9e461'
      ctx.beginPath()
      ctx.arc(x, y, flake.radius, 0, Math.PI * 2)
      ctx.fill()
    }
    return !reduced
  }
}
