// A dolhareubang, the stone grandfather statue of Jeju. Drawn 60 units tall with its feet at 0, 0.
export function drawHareubang(ctx, x, ground, height) {
  const shape = (color, draw) => {
    ctx.fillStyle = color
    ctx.beginPath()
    draw()
    ctx.fill()
  }
  const oval = (cx, cy, rx, ry, turn = 0) => {
    ctx.moveTo(cx + rx * Math.cos(turn), cy + rx * Math.sin(turn))
    ctx.ellipse(cx, cy, rx, ry, turn, 0, Math.PI * 2)
  }

  ctx.save()
  ctx.translate(x, ground)
  ctx.scale(height / 60, height / 60)

  const stone = ctx.createLinearGradient(-14, 0, 14, 0)
  stone.addColorStop(0, '#a3a9ab')
  stone.addColorStop(0.55, '#7f8689')
  stone.addColorStop(1, '#565e64')

  shape(stone, () => { // body
    ctx.moveTo(-12, 0)
    ctx.quadraticCurveTo(-16, -17, -11, -28)
    ctx.lineTo(11, -28)
    ctx.quadraticCurveTo(16, -17, 12, 0)
  })
  shape(stone, () => { // head
    ctx.moveTo(-10, -26)
    ctx.quadraticCurveTo(-13, -38, -10, -48)
    ctx.lineTo(10, -48)
    ctx.quadraticCurveTo(13, -38, 10, -26)
    ctx.quadraticCurveTo(0, -21, -10, -26)
  })
  shape('#4a5258', () => oval(0, -46.5, 13, 3)) // shade under the hat
  shape(stone, () => { // hat
    oval(0, -48, 13.5, 3)
    ctx.moveTo(-9, -48)
    ctx.bezierCurveTo(-9, -63, 9, -63, 9, -48)
  })
  shape('#e6f3f0', () => { // snow on the hat
    ctx.moveTo(-7.5, -55)
    ctx.bezierCurveTo(-5, -61.5, 5, -61.5, 7.5, -55)
    ctx.quadraticCurveTo(4, -53, 1.5, -55.4)
    ctx.quadraticCurveTo(-3, -52.6, -7.5, -55)
  })

  shape('#454d53', () => { oval(-5, -39.5, 4, 3.6); oval(5, -39.5, 4, 3.6) }) // eyes
  shape('#b4babb', () => { oval(-5, -39.7, 2.9, 2.6); oval(5, -39.7, 2.9, 2.6) })
  shape('#b4babb', () => { // nose
    ctx.moveTo(-1.4, -42)
    ctx.quadraticCurveTo(-4.4, -33, -2.6, -32)
    ctx.quadraticCurveTo(0, -30.6, 2.6, -32)
    ctx.quadraticCurveTo(4.4, -33, 1.4, -42)
  })
  ctx.strokeStyle = '#3f474d'
  ctx.lineCap = 'round'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(-4.5, -28.2)
  ctx.quadraticCurveTo(0, -26.4, 4.5, -28.2)
  ctx.stroke()

  shape('#4f575d', () => { oval(-5, -17.4, 8, 3.6, 0.14); oval(5, -10.4, 8, 3.6, -0.14) }) // hands on the belly
  shape('#a9afb0', () => { oval(-5, -18.2, 7.6, 3, 0.14); oval(5, -11.2, 7.6, 3, -0.14) })

  shape('#3c444a99', () => { // pores in the lava rock
    for (let i = 0; i < 26; i += 1) {
      oval(((i * 37) % 21) - 10, -2 - ((i * 53) % 47), 0.45 + (i % 3) * 0.2, 0.45)
    }
  })
  ctx.restore()
}
