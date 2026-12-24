import { drawTree, drawTreeLights } from './tree.js'

export function winterScene(ctx, width, height, dpr) {
  const backdrop = document.createElement('canvas')
  backdrop.width = ctx.canvas.width
  backdrop.height = ctx.canvas.height
  const bg = backdrop.getContext('2d')
  bg.scale(dpr, dpr)
  const x = width * 0.5
  const ground = height * 0.88
  const treeHeight = Math.min(width * 0.83, height * 0.73)
  const glow = bg.createRadialGradient(x, ground - treeHeight * 0.36, 0, x, ground - treeHeight * 0.36, treeHeight * 0.8)
  glow.addColorStop(0, '#22483c80')
  glow.addColorStop(1, '#18312b00')
  bg.fillStyle = glow
  bg.fillRect(0, 0, width, height)

  for (let i = 0; i < 160; i += 1) {
    const point = ((i * 197 + 17) % 401) / 401
    const level = ((i * 89 + 29) % 293) / 293
    const onGround = i > 78
    const starX = width * (0.045 + point * 0.91)
    const starY = onGround ? ground + (level - 0.16) * height * 0.09 : height * level * 0.85
    bg.fillStyle = i % 9 === 0 ? '#e8dcad86' : '#add1d75c'
    bg.font = `${i % 9 === 0 ? 10 : 8}px monospace`
    bg.fillText(onGround && i % 4 === 0 ? '_' : i % 13 === 0 ? '+' : '·', starX, starY)
  }

  drawTree(bg, x, ground, treeHeight)

  return (now, reduced) => {
    ctx.clearRect(0, 0, width, height)
    ctx.drawImage(backdrop, 0, 0, width, height)
    drawTreeLights(ctx, x, ground, treeHeight, reduced ? 0 : now / 1000)
  }
}
