import React, { useCallback, useState } from 'react'
import { readCard, sceneHash } from './cardLink.js'
import { globeScene } from './globeScene.js'
import { createGlobeSnow } from './globeSnow.js'
import { useCanvas } from './useCanvas.js'
import { useDeviceMotion } from './useDeviceMotion.js'

const motionCopy = {
  idle: 'On a phone, tap Enable shake first, then shake gently.',
  requesting: 'Waiting for motion permission…',
  checking: 'Checking for motion readings…',
  ready: 'Shake your phone to stir the snow.',
  denied: 'Motion access was declined. You can still tap to shake.',
  missing: 'No motion readings. Try Safari or tap to shake.',
  reduced: 'Tap for a gentle flurry.',
  unsupported: 'Tap to stir the snow.',
}

export function SnowGlobeScene({ hash, headingRef }) {
  const greeting = readCard(hash)
  const [snow] = useState(createGlobeSnow)
  const setup = useCallback((ctx, width, height) => globeScene(ctx, width, height, snow), [snow])
  const [canvas, redraw] = useCanvas(setup)
  const stir = useCallback(strength => {
    snow.stir(strength, window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    redraw.current?.()
  }, [snow, redraw])
  const motion = useDeviceMotion(stir)

  return (
    <main className="globe">
      <div className="globe-art">
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="globe-message">
        <h1 ref={headingRef} tabIndex={-1}>For {greeting.recipient}<span>.</span></h1>
        <p>{greeting.message}</p>
        <p className="signature">{greeting.signature}</p>
        <div className="shake-controls" aria-label="Snow globe controls" role="group">
          <button type="button" onClick={() => stir(1)}>Tap to shake</button>
          {motion.status !== 'unsupported' && motion.status !== 'reduced' && (
            <button type="button" disabled={!motion.canEnable} onClick={motion.enable}>Enable shake</button>
          )}
        </div>
        <p role="status" className="motion-status">{motionCopy[motion.status]}</p>
        <a className="return-link" href={sceneHash('christmas', hash)}><span aria-hidden="true">←</span> Back to the tree</a>
      </div>
    </main>
  )
}
