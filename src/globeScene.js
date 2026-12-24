import { drawTree, drawTreeLights } from './tree.js'

import { glass } from './globeSnow.js'
import { drawHareubang } from './hareubang.js'

function rim(ctx, radius) {
  ctx.beginPath()
  ctx.arc(glass.x, glass.y, radius, 0, Math.PI * 2)
}

function makeLayer(canvas) {
  const layer = document.createElement('canvas')
  layer.width = canvas.width
  layer.height = canvas.height
  return layer
}

function drawInterior(ctx) {
  const { x, y, radius } = glass
  ctx.save()
  rim(ctx, radius)
  ctx.clip()
  const sky = ctx.createLinearGradient(0, y - radius, 0, y + radius)
  sky.addColorStop(0, '#122839')
  sky.addColorStop(0.65, '#102b37')
  sky.addColorStop(1, '#3e6267')
  ctx.fillStyle = sky
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)

  ctx.fillStyle = '#c6e6ed75'
  for (let i = 0; i < 78; i += 1) {
    const dotX = x - radius + ((i * 97) % 173) / 173 * radius * 2
    const dotY = y - radius + ((i * 67) % 113) / 113 * radius * 1.78
    ctx.fillRect(dotX, dotY, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1)
  }

  ctx.fillStyle = '#adc9c8'
  ctx.beginPath()
  ctx.ellipse(x, 278, 147, 25, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#d9eeeb'
  ctx.beginPath()
  ctx.ellipse(x - 16, 274, 124, 14, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

function drawFrame(ctx) {
  const { x, y, radius } = glass
  const bevel = ctx.createLinearGradient(66, 85, 354, 257)
  bevel.addColorStop(0, '#ecfcffe0')
  bevel.addColorStop(0.38, '#99c9d177')
  bevel.addColorStop(0.68, '#daeaff38')
  bevel.addColorStop(1, '#e1fbf6b0')
  ctx.strokeStyle = bevel
  ctx.lineWidth = 2
  rim(ctx, radius)
  ctx.stroke()
  ctx.globalAlpha = 0.43
  ctx.lineWidth = 1
  rim(ctx, radius - 5)
  ctx.stroke()
  ctx.globalAlpha = 1

  ctx.strokeStyle = '#edfaff8c'
  ctx.lineCap = 'round'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(x, y, radius - 13, Math.PI * 1.12, Math.PI * 1.32)
  ctx.stroke()
  ctx.strokeStyle = '#edfaff6c'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(x, y, radius - 13, Math.PI * 1.36, Math.PI * 1.43)
  ctx.stroke()

  const wood = ctx.createLinearGradient(0, 282, 0, 342)
  wood.addColorStop(0, '#ca9660')
  wood.addColorStop(0.08, '#925d3b')
  wood.addColorStop(0.65, '#533244')
  wood.addColorStop(1, '#321f31')
  ctx.fillStyle = wood
  ctx.beginPath()
  ctx.moveTo(128, 282)
  ctx.lineTo(292, 282)
  ctx.quadraticCurveTo(296, 314, 311, 333)
  ctx.quadraticCurveTo(313, 340, 303, 340)
  ctx.lineTo(117, 340)
  ctx.quadraticCurveTo(107, 340, 109, 333)
  ctx.quadraticCurveTo(124, 314, 128, 282)
  ctx.fill()
  ctx.fillStyle = '#efc67775'
  ctx.fillRect(129, 285, 162, 1)
  ctx.fillRect(114, 330, 192, 1)
  ctx.fillStyle = '#efc677'
  ctx.font = '12px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText('✦', x, 317)
}

export function globeScene(ctx, width, height, snow, jeju) {
  const background = makeLayer(ctx.canvas)
  const tree = makeLayer(ctx.canvas)
  const frame = makeLayer(ctx.canvas)
  for (const layer of [background, tree, frame]) {
    layer.getContext('2d').scale(layer.width / 420, layer.height / 360)
  }
  drawInterior(background.getContext('2d'))
  const treeContext = tree.getContext('2d')
  drawTree(treeContext, glass.x, 271, 172)
  drawTreeLights(treeContext, glass.x, 271, 172, 0)
  if (jeju) drawHareubang(treeContext, 142, 276, 64)
  drawFrame(frame.getContext('2d'))

  let previous = performance.now()
  return (now, reduced) => {
    const animating = snow.step(Math.min(80, now - previous) / 1000)
    previous = now
    ctx.clearRect(0, 0, width, height)
    ctx.drawImage(background, 0, 0, width, height)

    ctx.save()
    ctx.scale(width / 420, height / 360)
    rim(ctx, glass.radius - 1)
    ctx.clip()
    snow.draw(ctx, false, reduced ? undefined : now)
    ctx.restore()

    ctx.drawImage(tree, 0, 0, width, height)
    ctx.save()
    ctx.scale(width / 420, height / 360)
    rim(ctx, glass.radius - 1)
    ctx.clip()
    snow.draw(ctx, true, reduced ? undefined : now)
    ctx.restore()

    ctx.drawImage(frame, 0, 0, width, height)
    return animating || (!reduced && snow.sparkles())
  }
}
