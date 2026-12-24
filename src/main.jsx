import React, { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ChristmasScene } from './ChristmasScene.jsx'
import './styles.css'

function App() {
  const [opened, setOpened] = useState(() => location.hash === '#globe')
  const [delivered, setDelivered] = useState(opened)
  const land = useCallback(() => setDelivered(true), [])

  useEffect(() => {
    function navigate() {
      setOpened(location.hash === '#globe')
      if (location.hash === '#globe') land()
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [land])

  return (
    <div className="page">
      <header className="masthead">
        <span className="brand"><span aria-hidden="true">✦</span> A Christmas Gift</span>
        <time dateTime="12-25">December 25</time>
      </header>
      {opened ? (
        <main className="gift-note">
          <h1>For you<span>.</span></h1>
          <p>May the season bring you warm wishes and a little magic.</p>
          <a href="#christmas">Back to the tree</a>
        </main>
      ) : (
        <ChristmasScene delivered={delivered} onLand={land} onOpen={() => { location.hash = 'globe' }} />
      )}
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
