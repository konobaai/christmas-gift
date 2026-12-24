const foliage = ['#234536', '#356551', '#488867', '#6ab38b', '#a3e9c0']
const bulbs = ['#ffd782', '#ff9cac', '#9eebc2', '#9bd9ff', '#d4adff', '#ffb188']
const ramp = '.,:;~=+*'
const mono = 'ui-monospace, Menlo, Consolas, monospace'

function grain(column, row) {
  const value = Math.sin(column * 127.1 + row * 311.7) * 43758.5453
  return value - Math.floor(value)
}

function foliageAt(column, row) {
  const radius = Math.max(
    1,
    ...[[0, 12, 8], [4, 18, 13], [9, 23, 17], [14, 29, 21]].map(([top, bottom, width]) =>
      row >= top && row <= bottom ? ((row - top + 1) / (bottom - top + 1)) * width : 0,
    ),
  )
  const noise = grain(column, row)
  if (Math.abs(column) > radius + noise - 0.5) return

  const side = column / radius
  const depth = Math.sqrt(Math.max(0, 1 - side * side))
  const light = Math.max(0, Math.min(0.999, depth * 0.55 - side * 0.19 + noise * 0.4))
  const branch = [11, 17, 22, 28].includes(row) && noise > 0.64
  const snow = branch && side < 0.44
  const garland = row > 4 && row < 27
    && Math.abs((row + side * 2.1 + depth * 0.8) % 5.5 - 2.7) < 0.5
  return {
    x: column,
    y: row,
    glyph: snow ? ['·', ':', '*'][Math.floor(noise * 3)] : garland ? '•' : ramp[Math.floor(light * ramp.length)],
    color: snow ? '#bdded4' : garland ? '#d6ad69' : foliage[Math.floor(light * foliage.length)],
    bulb: !snow && !garland && noise > 0.934,
    phase: noise * 177,
    colorIndex: Math.floor(grain(column + 29, row) * bulbs.length),
  }
}

const cells = []
for (let row = 0; row < 30; row += 1) {
  for (let column = -21; column <= 21; column += 1) {
    const cell = foliageAt(column, row)
    if (cell) cells.push(cell)
  }
}
const lights = cells.filter(({ bulb }) => bulb)

function treeGrid(ctx, x, base, height) {
  const cell = height / 35
  ctx.translate(x, base - cell * 33)
  ctx.font = `600 ${cell * 1.12}px ${mono}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  return cell
}

export function drawTree(ctx, x, base, height) {
  ctx.save()
  const cell = treeGrid(ctx, x, base, height)
  for (const point of cells) {
    ctx.fillStyle = point.color
    ctx.fillText(point.glyph, point.x * cell * 0.7, point.y * cell)
  }
  ctx.fillStyle = '#a27c5c'
  for (let row = 30; row < 33; row += 1) ctx.fillText('|#|', 0, row * cell)
  ctx.restore()
}

export function drawTreeLights(ctx, x, base, height, seconds) {
  ctx.save()
  const cell = treeGrid(ctx, x, base, height)
  for (const point of lights) {
    const pulse = (Math.sin(seconds * (0.8 + (point.phase % 2)) + point.phase) + 1) / 2
    const color = bulbs[(point.colorIndex + Math.floor(seconds * 0.42 + point.phase)) % bulbs.length]
    ctx.globalAlpha = 0.5 + pulse * 0.5
    ctx.fillStyle = color
    ctx.shadowColor = color
    ctx.shadowBlur = pulse * cell * 0.55
    ctx.fillText('.oO@'[Math.min(3, Math.floor(pulse * 4))], point.x * cell * 0.7, point.y * cell)
  }
  ctx.globalAlpha = 0.88 + Math.sin(seconds * 1.6) * 0.12
  ctx.fillStyle = '#ffe9ae'
  ctx.shadowColor = '#ffc771'
  ctx.shadowBlur = cell
  ctx.fillText('|', 0, -cell * 4)
  ctx.fillText('—✦—', 0, -cell * 3)
  ctx.fillText('|', 0, -cell * 2)
  ctx.restore()
}
