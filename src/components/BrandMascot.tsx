'use client'

import { useEffect, useId, useRef } from 'react'
import './brand-mascot.css'

export default function BrandMascot() {
  const mascot = useRef<HTMLSpanElement>(null)
  const silhouette = useId()

  useEffect(() => {
    const node = mascot.current
    const brand = node?.closest('a')
    if (!node || !brand) return

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let greeting: ReturnType<typeof setTimeout> | undefined
    let pointer = { x: 0, y: 0 }

    function resetLook() {
      cancelAnimationFrame(frame)
      frame = 0
      node!.style.setProperty('--mascot-look-x', '0px')
      node!.style.setProperty('--mascot-look-y', '0px')
      node!.style.setProperty('--mascot-lean', '0deg')
    }

    function look() {
      frame = 0
      const bounds = node!.getBoundingClientRect()
      const dx = pointer.x - bounds.left - bounds.width / 2
      const dy = pointer.y - bounds.top - bounds.height / 2
      const attention = Math.max(0, 1 - Math.hypot(dx, dy) / 320)
      const x = Math.max(-1, Math.min(1, dx / 75)) * attention
      const y = Math.max(-1, Math.min(1, dy / 75)) * attention
      node!.style.setProperty('--mascot-look-x', `${x.toFixed(2)}px`)
      node!.style.setProperty('--mascot-look-y', `${(y * .65).toFixed(2)}px`)
      node!.style.setProperty('--mascot-lean', `${(x * 4).toFixed(2)}deg`)
    }

    function follow(event: PointerEvent) {
      if (reducedMotion.matches || document.hidden || event.pointerType === 'touch') return
      pointer = { x: event.clientX, y: event.clientY }
      if (!frame) frame = requestAnimationFrame(look)
    }

    function greet() {
      if (reducedMotion.matches || document.hidden || greeting !== undefined) return
      brand!.dataset.greeting = 'true'
      greeting = setTimeout(() => {
        delete brand!.dataset.greeting
        greeting = undefined
      }, 1250)
    }

    function syncMotion() {
      const resting = reducedMotion.matches || document.hidden
      node!.dataset.resting = String(resting)
      if (resting) {
        clearTimeout(greeting)
        greeting = undefined
        delete brand!.dataset.greeting
        resetLook()
      }
    }

    syncMotion()
    brand.addEventListener('pointerenter', greet)
    brand.addEventListener('pointerdown', greet)
    brand.addEventListener('focus', greet)
    document.addEventListener('pointermove', follow, { passive: true })
    document.addEventListener('pointerleave', resetLook)
    document.addEventListener('visibilitychange', syncMotion)
    window.addEventListener('blur', resetLook)
    reducedMotion.addEventListener('change', syncMotion)
    return () => {
      clearTimeout(greeting)
      resetLook()
      delete brand.dataset.greeting
      brand.removeEventListener('pointerenter', greet)
      brand.removeEventListener('pointerdown', greet)
      brand.removeEventListener('focus', greet)
      document.removeEventListener('pointermove', follow)
      document.removeEventListener('pointerleave', resetLook)
      document.removeEventListener('visibilitychange', syncMotion)
      window.removeEventListener('blur', resetLook)
      reducedMotion.removeEventListener('change', syncMotion)
    }
  }, [])

  return <span ref={mascot} className="brand-mascot" aria-hidden="true">
    <span className="brand-mascot__shadow" />
    <span className="brand-mascot__float">
      <span className="brand-mascot__steer">
        <span className="brand-mascot__greeting">
          <svg className="brand-mascot__sprite" viewBox="0 0 24 19" width="37" height="30" fill="none" shapeRendering="crispEdges" focusable="false">
            <defs>
              <clipPath id={silhouette}>
                <path d="M8 0h8v1h2v1h2v2h2v3h2v12h-4v-1h-2v1h-4v-2h-4v2H6v-1H4v1H0V7h2V4h2V2h2V1h2Z" />
              </clipPath>
            </defs>
            {/* Keep the original pixel silhouette and palette; animate the face separately. */}
            <path fill="#159aff" d="M6 5h14v7H6z" />
            <path fill="#0c1e3f" d="M8 0h8v1H8zM6 1h12v1H6zM4 2h4v1H4zM16 2h4v1H16zM4 3h2v1H4zM18 3h2v1H18zM2 4h4v1H2zM18 4h4v1H18zM2 5h2v1H2zM20 5h2v1H20zM2 6h2v1H2zM20 6h2v1H20zM0 7h2v10H0zM22 7h2v10h-2zM4 16h2v1H4zM10 16h4v1H10zM18 16h2v1H18zM0 17h6v1H0zM10 17h4v1H10zM18 17h6v1H18zM0 18h4v1H0zM6 18h4v1H6zM14 18h4v1H14zM20 18h4v1H20z" />
            <path fill="#74d8ff" d="M8 2h8v1H8zM6 3h4v1H6zM6 4h2v1H6zM4 5h2v1H4zM4 6h2v1H4zM2 7h2v5H2z" />
            <path fill="#159aff" d="M10 3h8v1H10zM8 4h10v1H8zM6 5h14v1H6zM6 6h2v1H6zM12 6h2v1H12zM18 6h2v1H18zM4 7h4v5H4zM12 7h2v4h-2zM18 7h4v5h-4zM2 12h20v2H2zM2 14h2v1H2zM6 14h12v1H6zM20 14h2v1H20zM8 15h2v1H8zM14 15h2v1H14z" />
            <path fill="#1762ca" d="M4 14h2v1H4zM18 14h2v1H18zM2 15h6v1H2zM10 15h4v1H10zM16 15h6v1H16zM2 16h2v1H2zM6 16h4v1H6zM14 16h4v1H14zM20 16h2v1H20zM6 17h4v1H6zM14 17h4v1H14z" />
            <g className="brand-mascot__face" fill="#0c1e3f">
              <g className="brand-mascot__blink">
                <path className="brand-mascot__eyes" d="M8 6h4v5H8zM14 6h4v5h-4z" />
                <path className="brand-mascot__happy" d="M8 8h1V7h2v1h1v2h-1V9H9v1H8zM14 8h1V7h2v1h1v2h-1V9h-2v1h-1z" />
              </g>
              <path className="brand-mascot__mouth" d="M8 11h10v1H8z" />
              <path className="brand-mascot__smile" d="M10 11h6v1h-1v1h-4v-1h-1z" />
              <path className="brand-mascot__cheeks" fill="#ffb5ce" d="M5 10h2v1H5zM19 10h2v1h-2z" />
            </g>
            <g clipPath={`url(#${silhouette})`}>
              <path className="brand-mascot__sheen" fill="white" d="M-10-4h3L7 23H4z" />
            </g>
          </svg>
        </span>
      </span>
    </span>
    <span className="brand-mascot__spark brand-mascot__spark--one" />
    <span className="brand-mascot__spark brand-mascot__spark--two" />
    <span className="brand-mascot__spark brand-mascot__spark--three" />
    <span className="brand-mascot__spark brand-mascot__spark--four" />
  </span>
}
