import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createGlobeSnow, glass } from '../src/globeSnow.js'
import { createShakeDetector, motionAllowed, sideways } from '../src/useDeviceMotion.js'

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
  assert.equal(rest.length, 240)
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
  assert.equal(readFlakes(snow).length, 240)
})

test('sparkle and Jeju globes have thicker, sparkling snow, and tangerines stay plain', t => {
  const look = (snow, now) => {
    let dots = 0
    let sparks = 0
    const ctx = { beginPath() {}, moveTo() {}, fill() {}, arc() { dots += 1 }, quadraticCurveTo() { sparks += 1 } }
    snow.draw(ctx, false, now)
    snow.draw(ctx, true, now)
    return [dots, sparks > 0]
  }
  assert.deepEqual(look(createGlobeSnow(), 5000), [240, false])
  assert.deepEqual(look(createGlobeSnow('sparkle'), 5000), [380, true])
  const jeju = createGlobeSnow('jeju')
  assert.deepEqual(look(jeju, 5000), [380, true])
  assert.deepEqual(look(jeju, undefined), [380, false])

  t.mock.method(Math, 'random', () => 0.1)
  for (let shake = 0; shake < 3; shake += 1) {
    jeju.stir(1, false)
    for (let frame = 0; frame < 120; frame += 1) jeju.step(1 / 60)
  }
  assert.deepEqual(look(jeju, 5000), [240 * 3, false])
  assert.equal(jeju.sparkles(), false)
})

test('leaning waits for a shake, then slides resting snow to the low side inside the glass', () => {
  const snow = createGlobeSnow()
  const sides = () => readFlakes(snow).map(([x]) => x - glass.x)
  const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length
  const settle = () => {
    for (let frame = 0; frame < 600; frame += 1) {
      snow.step(1 / 60)
      for (const [x, y] of readFlakes(snow)) assert(Math.hypot(x - glass.x, y - glass.y) <= glass.radius)
    }
    assert.equal(snow.step(1 / 60), false)
  }

  assert.equal(snow.tilt(0.6), false)
  assert.equal(snow.step(1 / 60), false)
  snow.stir(1, false)
  settle()

  const rest = sides()
  assert(snow.tilt(0.08))
  settle()
  assert(mean(sides().map((x, index) => Math.abs(x - rest[index]))) < 3)

  for (const side of [0.55, -0.35, 0.35]) {
    assert(snow.tilt(side))
    assert.equal(snow.tilt(side + 0.01), false)
    settle()
    assert(mean(sides()) * Math.sign(side) > 25, `${mean(sides())} at ${side}`)
  }
})

test('tangerines fall only in the Jeju globe, and never in the first two shakes', t => {
  const kinds = (surprise, luck) => {
    const snow = createGlobeSnow(surprise)
    const seen = []
    for (let shake = 0; shake < 4; shake += 1) {
      const random = t.mock.method(Math, 'random', () => luck)
      for (let again = 0; again < 5; again += 1) {
        snow.stir(1, false)
        for (let frame = 0; frame < 20; frame += 1) snow.step(1 / 60)
      }
      random.mock.restore()
      const colors = new Set()
      snow.draw({ beginPath() {}, moveTo() {}, arc() {}, fill() { colors.add(this.fillStyle) } }, true)
      seen.push(colors.has('#f58a1f') ? 'tangerines' : 'snow')
      for (let frame = 0; frame < 120; frame += 1) snow.step(1 / 60)
    }
    return seen.join(' ')
  }
  assert.equal(kinds('jeju', 0.1), 'snow snow tangerines tangerines')
  assert.equal(kinds('jeju', 0.9), 'snow snow snow snow')
  assert.equal(kinds('sparkle', 0.1), 'snow snow snow snow')
  assert.equal(kinds('none', 0.1), 'snow snow snow snow')
})

test('the popup can be skipped only when the phone says every motion sensor is allowed', async () => {
  const ask = async query => {
    Object.defineProperty(navigator, 'permissions', { value: query && { query }, configurable: true })
    return motionAllowed()
  }
  assert.equal(await ask(async () => ({ state: 'granted' })), true)
  assert.equal(await ask(async ({ name }) => ({ state: name === 'gyroscope' ? 'prompt' : 'granted' })), false)
  assert.equal(await ask(async () => { throw new TypeError('unknown name') }), false)
  assert.equal(await ask(undefined), false)
})

test('leaning is read the same way however the phone is held', () => {
  const near = (value, expected) => assert(Math.abs(value - expected) < 1e-9, `${value} is not ${expected}`)
  near(sideways({ beta: 0, gamma: 30 }), 0.5)
  near(sideways({ beta: 90, gamma: 30 }), 0)
  near(sideways({ beta: 120, gamma: -90 }), 0.5)
  near(sideways({ beta: 30, gamma: 0 }, 90), 0.5)
  near(sideways({ beta: -30, gamma: 0 }, 270), 0.5)
  assert.equal(sideways({ beta: null, gamma: null }), null)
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
