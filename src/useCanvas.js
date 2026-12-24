import { useEffect, useRef } from 'react'

export function useCanvas(setup, onUnavailable) {
  const ref = useRef(null)
  const redraw = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas.getContext('2d')
    if (!context) {
      onUnavailable?.()
      return
    }

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let paint
    let raf
    let lastPaint = 0

    function frame(now) {
      if (now - lastPaint >= 32) {
        if (paint(now, motion.matches) === false) return
        lastPaint = now
      }
      raf = requestAnimationFrame(frame)
    }

    function refresh() {
      cancelAnimationFrame(raf)
      if (!paint || document.hidden) return
      const animating = paint(performance.now(), motion.matches) !== false
      if (animating) raf = requestAnimationFrame(frame)
    }

    function resize() {
      const { width, height } = canvas.getBoundingClientRect()
      if (!width || !height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      paint = setup(context, width, height, dpr)
      refresh()
    }

    redraw.current = refresh
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    motion.addEventListener('change', refresh)
    document.addEventListener('visibilitychange', refresh)
    resize()

    return () => {
      redraw.current = null
      observer.disconnect()
      cancelAnimationFrame(raf)
      motion.removeEventListener('change', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [setup, onUnavailable])

  return [ref, redraw]
}
