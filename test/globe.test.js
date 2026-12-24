import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createGlobeSnow, glass } from '../src/globeSnow.js'
import { createShakeDetector } from '../src/useDeviceMotion.js'

function readFlakes(snow) {
  const positions = []
  const context = {
    beginPath() {},
    moveTo() {},
    arc(x, y) { positions.push([x, y + 2]) },
    fill() {},
  }
  snow.draw(context, false)
  snow.draw(context, true)
  return positions
}

test('repeated shakes keep a fixed pool inside the glass and snow settles', () => {
  const snow = createGlobeSnow()
  const rest = readFlakes(snow)
  assert.equal(rest.length, 170)
  snow.stir(1, false)
  assert(snow.step(1 / 60))
  assert.notDeepEqual(readFlakes(snow), rest)

  for (let frame = 0; frame < 650; frame += 1) {
    if (frame === 50) snow.stir(1.25, false)
    snow.step(1 / 60)
    for (const [x, y] of readFlakes(snow)) {
      assert(Math.hypot(x - glass.x, y - glass.y) <= glass.radius)
    }
  }

  assert.equal(snow.step(1 / 60), false)
  assert.equal(readFlakes(snow).length, 170)
})

test('motion ignores incomplete, mild, stale and repeated samples', () => {
  const detect = createShakeDetector()
  const sample = (timeStamp, acceleration) => ({ timeStamp, acceleration })

  assert.equal(detect(sample(10, { x: null, y: 0, z: 0 }), 10), null)
  assert.equal(detect(sample(30, { x: 1, y: 2, z: 3 }), 30), 0)
  assert(detect(sample(100, { x: 18, y: 0, z: 0 }), 100) > 0)
  assert.equal(detect(sample(230, { x: 0, y: 18, z: 0 }), 230), 0)
  assert.equal(detect(sample(400, { x: 18, y: 0, z: 0 }), 900), null)
  assert.equal(detect(sample(500, { x: 0, y: 100, z: 0 }), 500), 1.25)
})

test('a gentle shake counts but a walking sway does not', () => {
  const swing = (peak, hertz, gravityOnly) => {
    const detect = createShakeDetector()
    let shakes = 0
    for (let time = 10; time < 2010; time += 1000 / 60) {
      const x = peak * Math.sin(2 * Math.PI * hertz * time / 1000)
      const reading = gravityOnly
        ? { accelerationIncludingGravity: { x, y: 0, z: 9.8 } }
        : { acceleration: { x, y: 0, z: 0 } }
      if (detect({ timeStamp: time, ...reading }, time) > 0) shakes += 1
    }
    return shakes
  }

  for (const gravityOnly of [false, true]) {
    assert(swing(7.4, 2.5, gravityOnly) > 0)
    assert.equal(swing(1.6, 2, gravityOnly), 0)
  }
})

test('gravity-only readings detect a sharp shake after a still reading', () => {
  const detect = createShakeDetector()
  const sample = (timeStamp, z) => ({ timeStamp, accelerationIncludingGravity: { x: 0, y: 0, z } })
  assert.equal(detect(sample(10, 9.8), 10), 0)
  assert.equal(detect(sample(40, 9.8), 40), 0)
  assert(detect(sample(60, 30), 60) > 0)
})
