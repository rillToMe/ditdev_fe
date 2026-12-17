'use client'

import { useEffect, useId, useRef } from 'react'
import './island-scene.css'

const STONES = [
  { x: 39, y: 113, delay: '-1.4s', duration: '6.8s' },
  { x: 51, y: 118, delay: '-4.2s', duration: '8.2s' },
  { x: 77, y: 127, delay: '-2.6s', duration: '7.6s' },
  { x: 97, y: 114, delay: '-5.1s', duration: '9.1s' },
  { x: 111, y: 110, delay: '-3.3s', duration: '7.2s' },
  { x: 114, y: 102, delay: '-.8s', duration: '8.6s' },
]

function ScratchingArm() {
  return <g className="island-scene__thinking">
    {/* This pose has the entire resting sleeve removed, including its cuff. */}
    <image href="/island/character_thinking.svg" width="144" height="132" />
    <g className="island-scene__raised-arm">
      <path fill="#142345" d="M76 50h7v2h4v-5h6v8h-2v4h-4v2h-6v-2h-3v-3h-2Z" />
      <path fill="#1060cc" d="M78 51h4v3h6v-5h3v6h-2v3h-3v1h-4v-2h-3v-3h-1Z" />
      <path fill="#208cef" d="M77 51h4v2h3v2h4v-5h2v5h-2v2h-6v-2h-3v-2h-2Z" />
      <path fill="#53c8ff" d="M79 52h2v2h3v1h-4v-1h-1Z" />
      <g className="island-scene__scratching-hand">
        <path fill="#142345" d="M80 27h8v3h1v5h2v5h1v11h-2v3h-7v-2h-2v-8h-1v-7h-1v-6h1Z" />
        <path fill="#1060cc" d="M82 29h5v7h2v5h1v9h-2v2h-3v-2h-2v-7h-1v-7h-1v-5h1Z" />
        <path fill="#208cef" d="M81 29h4v7h1v7h2v7h-3v-7h-1v-7h-2v-4h-1Z" />
        <path fill="#53c8ff" d="M81 30h2v6h1v5h-1v-5h-2Z" />
        <path fill="#142345" d="M77 20h4v2h3v2h2v4h2v5h-9v-3h-2v-4h-2v-3h2Z" />
        <path fill="#ffd199" d="M78 21h2v2h3v2h1v4h2v3h-6v-3h-2v-4h-2v-1h2Z" />
        <path fill="#f4986f" d="M82 25h2v4h2v3h-3v-4h-1Z" />
        <path fill="#fff7bd" d="M78 21h1v3h-1ZM79 25h2v1h-2Z" />
        <path fill="#142345" d="M79 31h9v4h-8v-2h-1Z" />
        <path fill="#53c8ff" d="M80 32h7v2h-6v-1h-1Z" />
        <path fill="#b0f3ff" d="M81 32h2v2h-2Z" />
      </g>
    </g>
  </g>
}

function WalkingCat() {
  return <g className="island-scene__cat-walk">
    <g transform="translate(100 72)">
      <path fill="#224d53" opacity=".15" d="M-11 0h23v1h-23Z" />
      <g className="island-scene__cat-facing">
        <g className="island-scene__walking-tail">
          <path fill="#142345" d="M-11-5h-4v-2h-2v-12h2v-2h3v2h1v6h-1v5h2v2h-1Z" />
          <path fill="#f89929" d="M-12-6h-2v-2h-2v-10h3v5h-1v6h2Z" />
          <path fill="#ffd047" d="M-15-17h1v5h-1Z" />
          <path fill="#fffef0" d="M-15-19h2v3h-2Z" />
        </g>
        <g className="island-scene__cat-leg island-scene__cat-leg--rear">
          <path fill="#142345" d="M-10-6h4v6h-5v-2h1ZM4-6h4v6H3v-2h1Z" />
          <path fill="#a4c3e6" d="M-9-5h2v4h-3v-1h1ZM5-5h2v4H4v-1h1Z" />
        </g>
        <g className="island-scene__walking-body">
          <path fill="#142345" d="M-11-13H3v-2h7v2h2v7h-2v3h-22v-2h-1v-6h1Z" />
          <path fill="#fffef0" d="M-10-12H4v-2h5v2h2v5H9v3H-11v-2h-1v-4h1Z" />
          <path fill="#a4c3e6" d="M-11-6H9v2H-11Z" />
          <path fill="#f89929" d="M-10-12h7v2h2v3h-5v-2h-4Z" />
          <path fill="#ffd047" d="M-9-12h5v2h-5Z" />
          <path fill="#fff7bd" d="M1-10h3v2H1Z" />
          <g className="island-scene__walking-head">
            <image href="/island/cat_walking_head.svg" x="0" y="-23" width="18" height="14" />
            <path fill="#ff7057" d="M4-9h10v1H4Z" />
            <path fill="#ffd047" d="M10-8h2v1h-2Z" />
          </g>
        </g>
        <g className="island-scene__cat-leg island-scene__cat-leg--front">
          <path fill="#142345" d="M-7-6h4v6h-5v-2h1ZM8-6h4v6H7v-2h1Z" />
          <path fill="#fffef0" d="M-6-5h2v4h-3v-1h1ZM9-5h2v4H8v-1h1Z" />
          <path fill="#a4c3e6" d="M-7-2h3v1h-3ZM8-2h3v1H8Z" />
        </g>
      </g>
    </g>
  </g>
}

export default function IslandScene() {
  const scene = useRef<HTMLDivElement>(null)
  const id = useId().replace(/:/g, '')
  const stone = `${id}-stone`
  const screen = `${id}-screen`

  useEffect(() => {
    const node = scene.current
    const hero = node?.closest('section')
    if (!node || !hero) return

    const pointerMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let frame = 0
    let pointer = { x: 0, y: 0 }
    const isPaused = () => hero.dataset.motionPaused === 'true' || document.hidden

    function steer() {
      frame = 0
      if (isPaused() || !pointerMotion.matches) return
      const bounds = hero!.getBoundingClientRect()
      const x = Math.max(-1, Math.min(1, (pointer.x - bounds.left) / bounds.width * 2 - 1))
      const y = Math.max(-1, Math.min(1, (pointer.y - bounds.top) / bounds.height * 2 - 1))
      node!.style.setProperty('--island-x', `${Math.round(x * 9)}px`)
      node!.style.setProperty('--island-y', `${Math.round(y * 6)}px`)
      node!.style.setProperty('--island-gaze', `${(x * .25).toFixed(2)}deg`)
    }

    function follow(event: PointerEvent) {
      if (event.pointerType === 'touch' || !pointerMotion.matches || isPaused()) return
      pointer = { x: event.clientX, y: event.clientY }
      if (!frame) frame = requestAnimationFrame(steer)
    }

    function stopFrame() {
      cancelAnimationFrame(frame)
      frame = 0
    }

    function reset() {
      stopFrame()
      if (isPaused() && pointerMotion.matches) return
      for (const property of ['--island-x', '--island-y', '--island-gaze']) {
        node!.style.removeProperty(property)
      }
    }

    const observer = new MutationObserver(() => { if (isPaused()) stopFrame() })
    observer.observe(hero, { attributes: true, attributeFilter: ['data-motion-paused'] })
    hero.addEventListener('pointermove', follow, { passive: true })
    hero.addEventListener('pointerleave', reset)
    pointerMotion.addEventListener('change', reset)
    window.addEventListener('blur', reset)
    return () => {
      stopFrame()
      observer.disconnect()
      hero.removeEventListener('pointermove', follow)
      hero.removeEventListener('pointerleave', reset)
      pointerMotion.removeEventListener('change', reset)
      window.removeEventListener('blur', reset)
    }
  }, [])

  return <>
    <link rel="preload" as="image" href="/island/terrain.svg" fetchPriority="high" />
    <link rel="preload" as="image" href="/island/character_laptop.svg" />
    <link rel="preload" as="image" href="/island/cat.svg" />
    <div ref={scene} className="island island-scene" role="img"
      aria-label="Adit coding beside his cat on a gently floating pixel art island">
      <div className="island-scene__world" aria-hidden="true">
        <div className="island-scene__sunlight" />
        <div className="island-scene__steer">
          <div className="island-scene__float">
            <svg className="island-scene__art" viewBox="0 0 144 132" width="576" height="528"
              shapeRendering="crispEdges" focusable="false">
              <defs>
                <clipPath id={screen}><path d="M31 54h25l3 15H36Z" /></clipPath>
                <g id={stone}>
                  <path fill="#142345" d="M1 0h3v1H1ZM0 1h1v3H0ZM4 1h1v3H4ZM1 4h3v1H1Z" />
                  <path fill="#393351" d="M3 1h1v2H3ZM1 3h3v1H1Z" />
                  <path fill="#94615d" d="M1 1h2v2H1Z" />
                </g>
              </defs>
              {/* The supplied layers share one viewBox. Terrain has the six stones removed at source. */}
              <image href="/island/terrain.svg" width="144" height="132" />
              <g className="island-scene__character-aim">
                <g className="island-scene__character">
                  <g className="island-scene__character-rest">
                    <image href="/island/character_laptop.svg" width="144" height="132" />
                    <g className="island-scene__blink">
                      <path fill="#ffd199" d="M48 37h4v6h-4ZM61 37h4v6h-4Z" />
                      <path fill="#142345" d="M48 40h4v1h-4ZM61 40h4v1h-4Z" />
                    </g>
                  </g>
                  <path className="island-scene__headphone" fill="#fffef0" d="M81 34h2v2h1v2h-1v2h-2v-2h-1v-2h1Z" />
                  <ScratchingArm />
                  <g clipPath={`url(#${screen})`}>
                    <path className="island-scene__screen-glow" fill="#b0f3ff" d="M31 54h25l3 15H36Z" />
                    <path className="island-scene__screen-sheen" fill="#fffef0" d="M18 51h3l12 20h-3Z" />
                    <g className="island-scene__screen-code" fill="#b0f3ff">
                      <path d="M33 56h5v.5h-5ZM34 57.5h3v.5h-3ZM34 59h4v.5h-4Z" />
                      <path className="island-scene__cursor" d="M39 59h1v.5h-1Z" />
                    </g>
                  </g>
                </g>
              </g>
              <g className="island-scene__cat-seated">
                <g className="island-scene__cat">
                  <image href="/island/cat.svg" width="144" height="132" />
                  <g className="island-scene__cat-blink">
                    <path fill="#fffef0" d="M93 58h2v2h-2ZM102 58h2v2h-2Z" />
                    <path fill="#142345" d="M93 59h2v1h-2ZM102 59h2v1h-2Z" />
                  </g>
                </g>
              </g>
              <WalkingCat />
              {STONES.map(({ x, y, delay, duration }, index) => <g key={index} transform={`translate(${x} ${y})`}>
                <g className="island-scene__rock" style={{ animationDelay: delay, animationDuration: duration }}>
                  <use href={`#${stone}`} />
                </g>
              </g>)}
            </svg>
            <svg className="island-scene__speech" viewBox="0 0 38 29" shapeRendering="crispEdges" focusable="false">
              <path fill="currentColor" d="M4 0h30v2h2v2h2v16h-2v2h-2v2H13v2h-3v2H4v-2h2v-2H4v-2H2v-2H0V4h2V2h2Z" />
              <path fill="white" d="M4 2h30v2h2v16h-2v2H11v2H9v1H8v-3H4v-2H2V4h2Z" />
              <g className="island-scene__code-symbol">
                <g className="island-scene__brackets" fill="currentColor">
                  <path d="M10 8h3v2h-2v2H9v1h2v2h2v2h-3v-2H8v-2H6v-2h2V10h2ZM25 8h3v2h2v1h2v2h-2v2h-2v2h-3v-2h2v-2h2v-1h-2v-2h-2Z" />
                </g>
                <path className="island-scene__slash" fill="#046cc3" d="M20 6h3v3h-2v4h-2v4h-1v2h-3v-3h2v-4h2V8h1Z" />
              </g>
              <g className="island-scene__question" fill="#046cc3">
                <path d="M16 5h7v2h2v5h-2v2h-3v3h-3v-5h3v-2h2V8h-5v2h-3V7h2ZM17 19h3v3h-3Z" />
                <path fill="#142345" d="M8 14h2v2H8ZM28 8h2v2h-2Z" />
              </g>
            </svg>
          </div>
        </div>
        <svg className="island-scene__breeze" viewBox="0 0 144 132" fill="none" focusable="false">
          <path className="island-scene__wind island-scene__wind--one" d="M-4 78h14v-2h5v-3h-3v3H7" />
          <path className="island-scene__wind island-scene__wind--two" d="M118 33h17v-2h5v-3h-3v3h-5" />
        </svg>
        <i className="island-scene__spark island-scene__spark--one" />
        <i className="island-scene__spark island-scene__spark--two" />
        <i className="island-scene__spark island-scene__spark--three" />
        <i className="island-scene__spark island-scene__spark--four" />
        <div className="island-scene__motes"><i /><i /><i /><i /><i /><i /></div>
      </div>
    </div>
  </>
}
