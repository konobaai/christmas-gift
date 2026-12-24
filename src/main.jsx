import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { isGlobe, sceneHash } from './cardLink.js'
import { ChristmasScene } from './ChristmasScene.jsx'
import { countdown } from './countdown.js'
import { SnowGlobeScene } from './SnowGlobeScene.jsx'
import { snowfall } from './snowfall.js'
import { useCanvas } from './useCanvas.js'
import { useDeviceMotion } from './useDeviceMotion.js'
import '@fontsource/song-myung/400.css'
import './styles.css'

function Countdown() {
  const [text, setText] = useState(() => countdown(Date.now()))
  useEffect(() => {
    const timer = setInterval(() => setText(countdown(Date.now())), 250)
    return () => clearInterval(timer)
  }, [])
  return <span className="countdown" role="timer"><span aria-hidden="true">🎄</span> {text}</span>
}

function Welcome({ motion, onDone }) {
  async function allow() {
    await motion.enable()
    onDone()
  }

  return (
    <main className="welcome">
      <div className="welcome-card">
        <h1>Shake to make it snow<span>.</span></h1>
        <p>There’s a snow globe inside. Let your phone feel you shake it.</p>
        <div className="shake-controls">
          <button type="button" disabled={!motion.canEnable} onClick={allow}>Enable shake</button>
          <button type="button" onClick={onDone}>Not now</button>
        </div>
      </div>
    </main>
  )
}

function App() {
  const [snow] = useCanvas(snowfall)
  const shakeGlobe = useRef(null)
  const motion = useDeviceMotion(useCallback(strength => shakeGlobe.current?.(strength), []))
  const [welcomes] = useState(motion.needsPermission)
  const [asking, setAsking] = useState(welcomes)
  const [hash, setHash] = useState(location.hash)
  const opened = isGlobe(hash)
  const [intro, setIntro] = useState(() => !opened && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [delivered, setDelivered] = useState(opened)
  const [reveal, setReveal] = useState(null)
  const stage = useRef(null)
  const globeHeading = useRef(null)
  const gift = useRef(null)
  const visitedGlobe = useRef(opened)
  const finishIntro = useCallback(() => setIntro(false), [])
  const land = useCallback(() => setDelivered(true), [])

  useEffect(() => {
    function navigate() {
      setHash(location.hash)
      if (isGlobe(location.hash)) {
        land()
        finishIntro()
      } else {
        setReveal(null)
      }
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [finishIntro, land])

  useEffect(() => {
    if (opened && !reveal) {
      visitedGlobe.current = true
      globeHeading.current?.focus({ preventScroll: true })
    } else if (!opened && visitedGlobe.current) {
      gift.current?.focus({ preventScroll: true })
    }
  }, [asking, opened, reveal])

  function openGift(event) {
    if (isGlobe(location.hash)) return
    const button = event.currentTarget.getBoundingClientRect()
    const bounds = stage.current.getBoundingClientRect()
    setReveal({
      '--reveal-x': `${button.left + button.width / 2 - bounds.left}px`,
      '--reveal-y': `${button.top + button.height / 2 - bounds.top}px`,
    })
    location.hash = sceneHash('globe', location.hash)
    setHash(location.hash)
  }

  function finishReveal(event) {
    if (event.target === event.currentTarget) setReveal(null)
  }

  const sky = <canvas className={intro && !welcomes ? 'page-snow opening-snow' : 'page-snow'} ref={snow} aria-hidden="true" />
  if (asking) return <>{sky}<Welcome motion={motion} onDone={() => setAsking(false)} /></>

  return (
    <>
      {sky}
      <div className={intro ? 'page opening-intro' : 'page'}>
        <header className="masthead">
          <span className="brand"><span aria-hidden="true">✦</span> A Christmas Gift</span>
          <div className="date">
            <time dateTime="12-25">December 25</time>
            <Countdown />
          </div>
        </header>
        <div className="scene-stack" ref={stage}>
          {(!opened || reveal) && (
            <div className="scene-layer" inert={opened}>
              <ChristmasScene
                intro={intro}
                onIntroEnd={finishIntro}
                delivered={delivered}
                onLand={land}
                onOpen={openGift}
                giftRef={gift}
              />
            </div>
          )}
          {opened && (
            <div
              className={reveal ? 'scene-layer globe-reveal' : 'scene-layer'}
              style={reveal ?? undefined}
              onAnimationEnd={finishReveal}
            >
              <SnowGlobeScene hash={hash} headingRef={globeHeading} motion={motion} onShakeRef={shakeGlobe} />
            </div>
          )}
        </div>
      </div>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
