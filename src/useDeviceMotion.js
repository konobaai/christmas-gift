import { useEffect, useState } from 'react'

const axes = ['x', 'y', 'z']
const shakeThreshold = 5 // m/s²: a gentle shake peaks near 7, walking near 2

function vector(source) {
  return source && axes.every(axis => Number.isFinite(source[axis]))
    ? axes.map(axis => source[axis])
    : null
}

export function createShakeDetector() {
  let gravity = null
  let lastSample = -Infinity
  let lastShake = -Infinity

  return (event, now) => {
    const timestamp = event.timeStamp > 1e12 ? event.timeStamp - performance.timeOrigin : event.timeStamp
    if (!Number.isFinite(timestamp) || now - timestamp > 350 || timestamp > now + 50 || timestamp <= lastSample) return null
    const direct = vector(event.acceleration)
    const raw = vector(event.accelerationIncludingGravity)
    if (!direct && !raw) return null
    const elapsed = timestamp - lastSample
    lastSample = timestamp

    let acceleration = direct
    if (!acceleration) {
      if (!gravity || elapsed > 350) gravity = raw
      const weight = 1 - Math.exp(-elapsed / 420)
      gravity = gravity.map((value, index) => value + weight * (raw[index] - value))
      acceleration = raw.map((value, index) => value - gravity[index])
    }

    const strength = Math.hypot(...acceleration)
    if (strength < shakeThreshold || now - lastShake < 320) return 0
    lastShake = now
    return Math.min(1.25, 0.55 + (strength - shakeThreshold) / 24)
  }
}

export function useDeviceMotion(onShake) {
  const supported = window.isSecureContext && typeof window.DeviceMotionEvent !== 'undefined'
  const needsPermission = supported && typeof window.DeviceMotionEvent.requestPermission === 'function'
  const touch = window.matchMedia('(pointer: coarse)').matches
  const [listening, setListening] = useState(supported && !needsPermission && touch)
  const [status, setStatus] = useState(listening ? 'checking' : 'idle')
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = event => setReduced(event.matches)
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    if (!listening || reduced) return
    const detect = createShakeDetector()
    let hasReadings = false
    const timeout = window.setTimeout(() => {
      window.removeEventListener('devicemotion', receive)
      setListening(false)
      setStatus('missing')
    }, 3200)

    function receive(event) {
      if (document.hidden) return
      const strength = detect(event, performance.now())
      if (strength === null) return
      if (!hasReadings) {
        hasReadings = true
        clearTimeout(timeout)
        setStatus('ready')
      }
      if (strength) onShake(strength)
    }

    window.addEventListener('devicemotion', receive)
    return () => {
      window.removeEventListener('devicemotion', receive)
      clearTimeout(timeout)
    }
  }, [listening, reduced, onShake])

  async function enable() {
    if (!supported || reduced || listening || status === 'requesting') return
    setStatus('requesting')
    try {
      const motion = window.DeviceMotionEvent
      if (typeof motion.requestPermission === 'function' && await motion.requestPermission() !== 'granted') {
        setStatus('denied')
        return
      }
      setListening(true)
      setStatus('checking')
    } catch {
      setStatus('denied')
    }
  }

  return {
    enable,
    needsPermission: needsPermission && touch && !reduced,
    status: reduced ? 'reduced' : supported ? status : 'unsupported',
    canEnable: supported && !reduced && !listening && status !== 'requesting',
  }
}
