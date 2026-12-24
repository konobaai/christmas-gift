export const glass = { x: 210, y: 166, radius: 142 }

const stepSeconds = 1 / 60
const duration = 9
const wall = glass.radius - 3

function floorAt(x) {
  const dx = x - glass.x
  return Math.min(274 + (dx / wall) ** 2 * 10, glass.y + Math.sqrt(Math.max(0, wall ** 2 - dx ** 2)))
}

function slopeAt(x) {
  return Math.max(-1.5, Math.min(1.5, (floorAt(x + 1) - floorAt(x - 1)) / 2))
}

export function createGlobeSnow(surprise = 'none') {
  const jeju = surprise === 'jeju'
  const sparkly = jeju || surprise === 'sparkle'
  const flakes = Array.from({ length: sparkly ? 380 : 240 }, (_, index) => {
    const x = glass.x + (Math.random() - 0.5) * 171
    return {
      x,
      y: floorAt(x),
      vx: 0,
      vy: 0,
      size: 0.55 + Math.random() * 1.55,
      front: index % 3 !== 0,
      glint: Math.random(),
      layer: Math.random(), // height in the heap when the globe leans
      spread: 0.5 + Math.random() * 1.1, // higher stops sooner on the way to the low side
    }
  })
  let remaining = 0
  let accumulator = 0
  let gentle = false
  let lean = 0
  let targetLean = 0
  let shakes = 0
  let tangerines = false

  // 0 in the middle and on the high side, 1 at the low edge of the floor.
  const lowSide = x => Math.max(0, (x - glass.x) * Math.sign(lean) / 85)
  const restAt = flake => floorAt(flake.x) - flake.layer * Math.abs(lean) * lowSide(flake.x) * 70

  function stir(strength, reduced) {
    // One long shake calls this many times, so only a pause starts a new one.
    if (remaining < duration - 1.5) {
      shakes += 1
      tangerines = jeju && shakes > 2 && Math.random() < 0.3
    }
    gentle = reduced
    remaining = gentle ? 2.4 : duration
    accumulator = 0
    for (const flake of flakes) {
      const force = gentle ? 0.23 : strength
      flake.vx = Math.max(-145, Math.min(145, flake.vx * 0.35 + (Math.random() - 0.5) * 210 * force))
      flake.vy = Math.max(-228, flake.vy * 0.15 - (58 + Math.random() * 145) * force)
    }
  }

  // side runs from -1 (left edge down) to 1 (right edge down). Waits for the first shake. Returns true when resting snow needs to move again.
  function tilt(side) {
    if (!shakes || Math.abs(side - targetLean) < 0.04) return false
    const resting = remaining <= 0
    targetLean = side
    remaining = Math.max(remaining, 3)
    return resting
  }

  function step(dt) {
    if (remaining <= 0) return false
    accumulator += Math.min(dt, 0.08)
    while (remaining > 0 && accumulator + 1e-9 >= stepSeconds) {
      accumulator -= stepSeconds
      remaining -= stepSeconds
      lean += (targetLean - lean) * 0.08
      for (const flake of flakes) {
        const swirl = gentle ? 0 : Math.sin(flake.y / 42 + remaining) * (remaining / duration) ** 2 * 45
        const drift = flake.y < restAt(flake) ? swirl + lean * 90 : 0
        flake.vx = (flake.vx + drift * stepSeconds) * 0.985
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

        const floor = restAt(flake)
        if (flake.y >= floor || remaining <= 0) {
          flake.y = floor
          flake.vy = 0
          const climb = 1 - flake.layer * Math.min(1, Math.abs(lean) * 2) // the top of the heap reaches up the glass
          const pull = 2 * lean * (1 - lowSide(flake.x) * flake.spread) + slopeAt(flake.x) * climb
          const grip = 0.26 + flake.size * 0.06
          flake.vx = Math.abs(pull) > grip ? (flake.vx + pull * 260 * stepSeconds) * 0.97 : flake.vx * 0.55
        }
      }
    }
    return remaining > 0
  }

  function drawTangerines(ctx, front) {
    const [peel, shine, leaf] = front ? ['#f58a1f', '#ffb75e', '#4f9a4c'] : ['#c76a1c', '#dd8636', '#3a7440']
    for (const flake of flakes.slice(0, 240)) {
      if (flake.front !== front) continue
      const radius = 1.4 + flake.size * 1.5
      const dot = (color, dx, dy, scale) => {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(flake.x + dx * radius, flake.y + (dy - 1) * radius, radius * scale, 0, Math.PI * 2)
        ctx.fill()
      }
      dot(peel, 0, 0, 1)
      dot(shine, -0.3, -0.25, 0.36)
      dot(leaf, 0.18, -0.95, 0.34)
    }
  }

  function drawSparkles(ctx, front, now) {
    for (const warm of [false, true]) {
      ctx.fillStyle = warm ? '#ffe2a0' : '#ffffff'
      ctx.beginPath()
      flakes.forEach(({ x, y, vy, size, glint, front: near }, index) => {
        if (near !== front || index % 2 || (index % 6 === 0) !== warm) return
        if (vy === 0 && index % 8) return // resting snow lies close together, so fewer flakes sparkle
        const shine = Math.sin(now / (260 + glint * 340) + glint * 40) - 0.6
        if (shine <= 0) return
        const reach = shine * (7 + size * 5)
        const middle = y - 2
        ctx.moveTo(x, middle - reach)
        ctx.quadraticCurveTo(x, middle, x + reach, middle)
        ctx.quadraticCurveTo(x, middle, x, middle + reach)
        ctx.quadraticCurveTo(x, middle, x - reach, middle)
        ctx.quadraticCurveTo(x, middle, x, middle - reach)
      })
      ctx.fill()
    }
  }

  const sparkles = () => sparkly && !tangerines

  // Without a time, as with Reduce Motion, the snow doesn't sparkle.
  function draw(ctx, front, now) {
    if (tangerines) return drawTangerines(ctx, front)
    ctx.fillStyle = front ? '#f1fbefde' : '#c6e6ed90'
    ctx.beginPath()
    for (const flake of flakes) {
      if (flake.front !== front) continue
      ctx.moveTo(flake.x + flake.size, flake.y - 2)
      ctx.arc(flake.x, flake.y - 2, flake.size, 0, Math.PI * 2)
    }
    ctx.fill()
    if (now !== undefined && sparkles()) drawSparkles(ctx, front, now)
  }

  return { stir, tilt, step, draw, sparkles }
}
