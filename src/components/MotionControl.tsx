'use client'

import { useEffect, useRef, useState } from 'react'

export default function MotionControl() {
  const [paused, setPaused] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const hero = button.current?.closest('section')
    if (!hero) return
    let visible = true
    const syncMotion = () => {
      hero.dataset.motionPaused = String(paused || !visible || document.hidden)
    }
    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        syncMotion()
      })
      : null
    observer?.observe(hero)
    document.addEventListener('visibilitychange', syncMotion)
    syncMotion()
    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', syncMotion)
      delete hero.dataset.motionPaused
    }
  }, [paused])
  const label = paused ? 'Play sky animation' : 'Pause sky animation'
  return <button ref={button} type="button" className="motion-control" aria-label={label} title={label}
    aria-pressed={paused} data-paused={paused} onClick={() => setPaused(!paused)}>
    <svg viewBox="0 0 16 16" aria-hidden="true" width="16" height="16" fill="currentColor">
      <path d={paused ? 'M3 1v14l11-7Z' : 'M3 2h3v12H3zM10 2h3v12h-3z'} />
    </svg>
  </button>
}
