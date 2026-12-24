import React, { useCallback, useEffect, useState } from 'react'
import { sceneHash } from './cardLink.js'
import { GoldEnd } from './GoldEnd.jsx'
import { globeScene } from './globeScene.js'
import { createGlobeSnow } from './globeSnow.js'
import { useCanvas } from './useCanvas.js'

export function SnowGlobeScene({ text, hash, headingRef, onShakeRef }) {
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
        <button type="button" className="globe-tap" aria-label={text.globeReadAloud} onClick={() => stir(1)} />
      </div>
      <div className="globe-message">
        <h1 ref={headingRef} tabIndex={-1}><GoldEnd>{text.greetingTitle.replaceAll('{recipient}', () => text.recipient)}</GoldEnd></h1>
        <p>{text.message}</p>
        <p className="signature">{text.signature}</p>
        <p className="shake-hint">{text.shakeHint}</p>
        <a className="return-link" href={sceneHash('christmas', hash)}><span aria-hidden="true">←</span> {text.backLink}</a>
      </div>
    </main>
  )
}
