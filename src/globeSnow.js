export const glass = { x: 210, y: 166, radius: 142 }

const stepSeconds = 1 / 60
const duration = 9
const wall = glass.radius - 3

function floorAt(x) {
  const dx = x - glass.x
  return Math.min(274 + (dx / wall) ** 2 * 10, glass.y + Math.sqrt(Math.max(0, wall ** 2 - dx ** 2)))
}

export function createGlobeSnow() {
  const flakes = Array.from({ length: 240 }, (_, index) => {
    const x = glass.x + (Math.random() - 0.5) * 171
    return {
      x,
      y: floorAt(x),
      vx: 0,
      vy: 0,
      size: 0.55 + Math.random() * 1.55,
      front: index % 3 !== 0,
    }
  })
  let remaining = 0
  let accumulator = 0
  let gentle = false

  function stir(strength, reduced) {
    gentle = reduced
    remaining = gentle ? 2.4 : duration
    accumulator = 0
    for (const flake of flakes) {
      const force = gentle ? 0.23 : strength
      flake.vx = Math.max(-145, Math.min(145, flake.vx * 0.35 + (Math.random() - 0.5) * 210 * force))
      flake.vy = Math.max(-228, flake.vy * 0.15 - (58 + Math.random() * 145) * force)
    }
  }

  function step(dt) {
    if (remaining <= 0) return false
    accumulator += Math.min(dt, 0.08)
    while (remaining > 0 && accumulator + 1e-9 >= stepSeconds) {
      accumulator -= stepSeconds
      remaining -= stepSeconds
      for (const flake of flakes) {
        const swirl = gentle ? 0 : Math.sin(flake.y / 42 + remaining) * (remaining / duration) ** 2 * 45
        flake.vx = (flake.vx + swirl * stepSeconds) * 0.985
        flake.vy = (flake.vy + (gentle ? 56 : 41 + flake.size * 5) * stepSeconds) * 0.995
        flake.x += flake.vx * stepSeconds
        flake.y += flake.vy * stepSeconds

        const dx = flake.x - glass.x
        const dy = flake.y - glass.y
        const distance = Math.hypot(dx, dy)
        if (distance > wall) {
          const nx = dx / distance
          const ny = dy / distance
          flake.x = glass.x + nx * wall
          flake.y = glass.y + ny * wall
          const outward = Math.max(0, flake.vx * nx + flake.vy * ny)
          flake.vx -= 1.25 * outward * nx
          flake.vy -= 1.25 * outward * ny
        }

        const floor = floorAt(flake.x)
        if (flake.y >= floor || remaining <= 0) {
          flake.y = floor
          flake.vy = 0
          flake.vx *= 0.55
        }
      }
    }
    return remaining > 0
  }

  function draw(ctx, front) {
    ctx.fillStyle = front ? '#f1fbefde' : '#c6e6ed90'
    ctx.beginPath()
    for (const flake of flakes) {
      if (flake.front !== front) continue
      ctx.moveTo(flake.x + flake.size, flake.y - 2)
      ctx.arc(flake.x, flake.y - 2, flake.size, 0, Math.PI * 2)
    }
    ctx.fill()
  }

  return { stir, step, draw }
}
