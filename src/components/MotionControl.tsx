'use client'

import { useEffect, useRef, useState } from 'react'

export default function MotionControl() {
  const [paused, setPaused] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const hero = button.current?.closest('section')
    if (!hero || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      hero.classList.toggle('offscreen', !entry.isIntersecting)
    })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])
  const label = paused ? 'Play sky animation' : 'Pause sky animation'
  return <button ref={button} type="button" className="motion-control" aria-label={label} title={label}
    data-paused={paused} onClick={() => setPaused(!paused)}>
    <svg viewBox="0 0 16 16" aria-hidden="true" width="16" height="16" fill="currentColor">
      <path d={paused ? 'M3 1v14l11-7Z' : 'M3 2h3v12H3zM10 2h3v12h-3z'} />
    </svg>
  </button>
}
