import React, { useCallback, useLayoutEffect, useRef } from 'react'
import { giftX, groundY } from './santa.js'
import { useCanvas } from './useCanvas.js'
import { winterScene } from './winterScene.js'

export function ChristmasScene({ intro, onIntroEnd, delivered, onLand, onOpen, giftRef }) {
  const title = useRef(null)
  const delivery = useRef({ start: intro ? null : performance.now(), finished: delivered })

  useLayoutEffect(() => {
    if (!intro) {
      delivery.current.start ??= performance.now()
      return
    }

    const heading = title.current
    const bounds = heading.getBoundingClientRect()
    const lineWidth = heading.firstElementChild.getBoundingClientRect().width
    const viewport = window.visualViewport
    const centerX = (viewport?.offsetLeft ?? 0) + (viewport?.width ?? window.innerWidth) / 2
    const centerY = (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight) / 2

    heading.style.setProperty('--opening-x', `${centerX - bounds.left - bounds.width / 2}px`)
    heading.style.setProperty('--opening-y', `${centerY - bounds.top - bounds.height / 2}px`)
    heading.style.setProperty('--opening-line-x', `${(bounds.width - lineWidth) / 2}px`)

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const width = window.innerWidth
    const resize = () => {
      if (window.innerWidth !== width) onIntroEnd()
    }
    motion.addEventListener('change', onIntroEnd)
    window.addEventListener('resize', resize)
    return () => {
      motion.removeEventListener('change', onIntroEnd)
      window.removeEventListener('resize', resize)
    }
  }, [intro, onIntroEnd])

  function finishTitle(event) {
    if (event.target === event.currentTarget && event.animationName === 'opening-title') onIntroEnd()
  }
  const setup = useCallback(
    (context, width, height, dpr) => winterScene(context, width, height, dpr, delivery.current, onLand),
    [onLand],
  )
  const [canvas] = useCanvas(setup, onLand)

  return (
    <main className="delivery">
      <div className="greeting">
        <h1 className="delivery-title" ref={title} onAnimationEnd={finishTitle}>
          <span className="delivery-title-line">Merry</span>{' '}
          <span className="delivery-title-line">Christmas<span>.</span></span>
        </h1>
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
