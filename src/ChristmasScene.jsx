import React, { useCallback, useRef } from 'react'
import { giftX, groundY } from './santa.js'
import { useCanvas } from './useCanvas.js'
import { winterScene } from './winterScene.js'

export function ChristmasScene({ delivered, onLand, onOpen, giftRef }) {
  const delivery = useRef({ start: performance.now(), finished: delivered })
  const setup = useCallback(
    (context, width, height, dpr) => winterScene(context, width, height, dpr, delivery.current, onLand),
    [onLand],
  )
  const [canvas] = useCanvas(setup, onLand)

  return (
    <main className="delivery">
      <div className="greeting">
        <h1>Merry<br />Christmas<span>.</span></h1>
        <p>Wishing you a little wonder this Christmas.</p>
        <p className="delivery-status" role="status">
          {delivered ? 'A little something for you. Tap the present to open.' : 'Your gift is on its way…'}
        </p>
      </div>
      <div className="winter-art">
        <canvas ref={canvas} aria-hidden="true" />
        {delivered && (
          <button
            ref={giftRef}
            type="button"
            className="gift"
            aria-label="Open your Christmas present"
            style={{ '--gift-x': `${giftX * 100}%`, '--ground-y': `${groundY * 100}%` }}
            onClick={onOpen}
          >
            <span className="gift-box" aria-hidden="true" />
            <span className="gift-label" aria-hidden="true">Open me</span>
          </button>
        )}
      </div>
    </main>
  )
}
