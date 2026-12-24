import React, { useCallback, useEffect, useState } from 'react'
import { sceneHash } from './cardLink.js'
import { GoldEnd } from './GoldEnd.jsx'
import { globeScene } from './globeScene.js'
import { createGlobeSnow } from './globeSnow.js'
import { useCanvas } from './useCanvas.js'

const statusText = {
  idle: 'shakeOff',
  requesting: 'shakeAsking',
  checking: 'shakeChecking',
  ready: 'shakeReady',
  denied: 'shakeDeclined',
  missing: 'shakeNotFound',
  reduced: 'shakeReducedMotion',
  unsupported: 'shakeUnsupported',
}

export function SnowGlobeScene({ text, hash, headingRef, motion, onShakeRef }) {
  const [snow] = useState(createGlobeSnow)
  const setup = useCallback((ctx, width, height) => globeScene(ctx, width, height, snow), [snow])
  const [canvas, redraw] = useCanvas(setup)
  const stir = useCallback(strength => {
    snow.stir(strength, window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    redraw.current?.()
  }, [snow, redraw])

  useEffect(() => {
    onShakeRef.current = stir
    return () => { onShakeRef.current = null }
  }, [onShakeRef, stir])

  return (
    <main className="globe">
      <div className="globe-art">
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="globe-message">
        <h1 ref={headingRef} tabIndex={-1}><GoldEnd>{text.greetingTitle.replaceAll('{recipient}', () => text.recipient)}</GoldEnd></h1>
        <p>{text.message}</p>
        <p className="signature">{text.signature}</p>
        <div className="shake-controls" aria-label={text.shakeButtonsReadAloud} role="group">
          <button type="button" onClick={() => stir(1)}>{text.shakeButton}</button>
          {motion.canEnable && <button type="button" onClick={motion.enable}>{text.enableShakeButton}</button>}
        </div>
        <p role="status" className="motion-status">{text[statusText[motion.status]]}</p>
        <a className="return-link" href={sceneHash('christmas', hash)}><span aria-hidden="true">←</span> {text.backLink}</a>
      </div>
    </main>
  )
}
