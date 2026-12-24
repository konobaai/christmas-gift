import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { isGlobe, openCard, readCard, sceneHash, wordIn } from './cardLink.js'
import { ChristmasScene } from './ChristmasScene.jsx'
import { countdown } from './countdown.js'
import { GoldEnd } from './GoldEnd.jsx'
import { SnowGlobeScene } from './SnowGlobeScene.jsx'
import { snowfall } from './snowfall.js'
import { useCanvas } from './useCanvas.js'
import { motionAllowed, useDeviceMotion } from './useDeviceMotion.js'
import '@fontsource/gowun-batang/700.css'
import './styles.css'

const word = wordIn(location.hash)
const privateText = word && await openCard(word)

// The heading font comes in pieces. Wait for them so letters don't change after the card appears.
const first = privateText || readCard(location.hash)
const headings = ['shakePopupTitle', 'titleLine1', 'titleLine2', 'greetingTitle', 'recipient', 'signature'].map(field => first[field]).join('')
await Promise.race([
  document.fonts.load("1em 'Gowun Batang'", headings).catch(() => {}),
  new Promise(resolve => setTimeout(resolve, 5000)),
])

const allowed = first.shakePopup === 'when needed' && await motionAllowed()

function Countdown({ onChristmas, hoursAheadOfUtc }) {
  const [left, setLeft] = useState(() => countdown(Date.now(), hoursAheadOfUtc))
  useEffect(() => {
    const timer = setInterval(() => setLeft(countdown(Date.now(), hoursAheadOfUtc)), 250)
    return () => clearInterval(timer)
  }, [hoursAheadOfUtc])
  return <span className="countdown" role="timer"><span aria-hidden="true">🎄</span> {left ?? onChristmas}</span>
}

function Welcome({ text, motion, onDone }) {
  async function allow() {
    await motion.enable()
    onDone()
  }

  return (
    <main className="welcome">
      <div className="welcome-card">
        <h1><GoldEnd>{text.shakePopupTitle}</GoldEnd></h1>
        <p>{text.shakePopupMessage}</p>
        <div className="shake-controls">
          <button type="button" onClick={allow}>{text.shakePopupYes}</button>
          <button type="button" onClick={onDone}>{text.shakePopupNo}</button>
        </div>
      </div>
    </main>
  )
}

function App() {
  const [snow] = useCanvas(snowfall)
  const globe = useRef(null)
  const motion = useDeviceMotion(
    useCallback(strength => globe.current?.stir(strength), []),
    useCallback(side => globe.current?.tilt(side), []),
    allowed,
  )
  const [welcomes] = useState(motion.needsPermission)
  const [asking, setAsking] = useState(welcomes)
  const [hash, setHash] = useState(location.hash)
  const text = privateText || readCard(hash)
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
      if (wordIn(location.hash) !== word) return location.reload()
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

  useEffect(() => { document.title = text.browserTab }, [text.browserTab])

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
  if (asking) return <>{sky}<Welcome text={text} motion={motion} onDone={() => setAsking(false)} /></>

  return (
    <>
      {sky}
      <div className={intro ? 'page opening-intro' : 'page'}>
        <header className="masthead">
          <span className="brand"><span aria-hidden="true">✦</span> {text.headerName}</span>
          <div className="date">
            <time dateTime="12-25">{text.headerDate}</time>
            <Countdown onChristmas={text.timerOnChristmas} hoursAheadOfUtc={Number(text.timerHoursAheadOfUtc)} />
          </div>
        </header>
        <div className="scene-stack" ref={stage}>
          {(!opened || reveal) && (
            <div className="scene-layer" inert={opened}>
              <ChristmasScene
                text={text}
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
              <SnowGlobeScene text={text} hash={hash} headingRef={globeHeading} motionRef={globe} />
            </div>
          )}
        </div>
      </div>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
