import React from 'react'
import { createRoot } from 'react-dom/client'
import { useCanvas } from './useCanvas.js'
import { winterScene } from './winterScene.js'
import './styles.css'

function App() {
  const canvas = useCanvas(winterScene)

  return (
    <div className="page">
      <header className="masthead">
        <span className="brand"><span aria-hidden="true">✦</span> A Christmas Gift</span>
        <time dateTime="12-25">December 25</time>
      </header>
      <main className="delivery">
        <div className="greeting">
          <h1>Merry<br />Christmas<span>.</span></h1>
          <p>Wishing you a little wonder this Christmas.</p>
        </div>
        <div className="winter-art">
          <canvas ref={canvas} aria-hidden="true" />
        </div>
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
