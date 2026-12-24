import React from 'react'
import { greeting } from './christmas.config.js'
import { globeScene } from './globeScene.js'
import { useCanvas } from './useCanvas.js'

export function SnowGlobeScene({ headingRef }) {
  const canvas = useCanvas(globeScene)

  return (
    <main className="globe">
      <div className="globe-art">
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="globe-message">
        <h1 ref={headingRef} tabIndex={-1}>For {greeting.recipient}<span>.</span></h1>
        <p>{greeting.message}</p>
        <p className="signature">{greeting.signature}</p>
        <a className="return-link" href="#christmas"><span aria-hidden="true">←</span> Back to the tree</a>
      </div>
    </main>
  )
}
