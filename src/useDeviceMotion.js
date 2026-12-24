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

// How far the screen leans sideways: -1 is left edge down, 1 is right edge down.
export function sideways({ beta, gamma }, screenAngle = 0) {
  if (!Number.isFinite(beta) || !Number.isFinite(gamma)) return null
  const [front, side, turn] = [beta, gamma, screenAngle].map(degrees => degrees * Math.PI / 180)
  return Math.cos(front) * Math.sin(side) * Math.cos(turn) + Math.sin(front) * Math.sin(turn)
}

// iPhones can't answer this, so they count as not allowed yet.
export async function motionAllowed() {
  try {
    const sensors = await Promise.all(['accelerometer', 'gyroscope'].map(name => navigator.permissions.query({ name })))
    return sensors.every(({ state }) => state === 'granted')
  } catch {
    return false
  }
}

export function useDeviceMotion(onShake, onTilt, allowed) {
  const supported = window.isSecureContext && typeof window.DeviceMotionEvent !== 'undefined'
  const needsPermission = supported && !allowed && typeof window.DeviceMotionEvent.requestPermission === 'function'
  const touch = window.matchMedia('(pointer: coarse)').matches
  const [listening, setListening] = useState(supported && !needsPermission && touch)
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

    function receive(event) {
      if (document.hidden) return
      const strength = detect(event, performance.now())
      if (strength) onShake(strength)
    }

    function lean(event) {
      const side = sideways(event, window.screen.orientation?.angle)
      if (side !== null) onTilt(side)
    }

    window.addEventListener('devicemotion', receive)
    window.addEventListener('deviceorientation', lean)
    return () => {
      window.removeEventListener('devicemotion', receive)
      window.removeEventListener('deviceorientation', lean)
    }
  }, [listening, reduced, onShake, onTilt])

  async function enable() {
    try {
      if (await window.DeviceMotionEvent.requestPermission() === 'granted') setListening(true)
    } catch {
      // Declined or unavailable: tapping the globe still stirs the snow.
    }
  }

  return { enable, needsPermission: needsPermission && touch && !reduced }
}
