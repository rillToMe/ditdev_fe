'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import BrandMascot from './BrandMascot'

const items = ['Home', 'Projects', 'About', 'Skills', 'Journey']

export default function Navigation({ detail = false }: { detail?: boolean }) {
  const [active, setActive] = useState(detail ? 'projects' : 'home')
  const [docked, setDocked] = useState(false)
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('section[data-section]'))
    function update() {
      setDocked(window.scrollY > 32)
      if (detail) return
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
      const current = sections.findLast(section => section.getBoundingClientRect().top < window.innerHeight * .34)
      setActive(atEnd ? 'contact' : current?.dataset.section ?? 'home')
    }
    update()
    const layout = new ResizeObserver(update)
    sections.forEach(section => layout.observe(section))
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      layout.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [detail])

  // CSS stays visible by default for non-scripted visits and reduced motion.
  useEffect(() => {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const nodes = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const observer = new IntersectionObserver(entries => {
      let delay = 0
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const el = entry.target as HTMLElement
        el.style.setProperty('--delay', Math.min(delay++ * 65, 215) + 'ms')
        el.classList.remove('waiting')
        observer.unobserve(el)
      }
    }, { rootMargin: '0px 0px -3%' })
    nodes.forEach(node => {
      if (node.getBoundingClientRect().top >= window.innerHeight) {
        node.classList.add('waiting')
        observer.observe(node)
      }
    })
    return () => {
      observer.disconnect()
      nodes.forEach(node => node.classList.remove('waiting'))
    }
  }, [])

  const href = (id: string) => (detail ? '/' : '') + '#' + id
  function close() { setOpen(false) }

  return <>
    <a className="skip" href="#main">Skip to content</a>
    {open && <div className="nav-shade" onClick={close} />}
    <header className={'mast' + (docked || open ? ' docked' : '')}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close() }}
      onKeyDown={event => { if (event.key === 'Escape') { close(); toggle.current?.focus() } }}>
      <div className="wrap mast-row">
        <Link className="brand" href={href('home')} onClick={close} aria-label="DitDev home">
          <BrandMascot />
          <span className="brand-wordmark" aria-hidden="true">
            {'ditdev'.split('').map((letter, index) => <span key={index}>{letter}</span>)}
          </span>
        </Link>
        <button ref={toggle} type="button" className="nav-toggle" onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="sections">
          <span /><span />
        </button>
        <nav id="sections" className={open ? 'is-open' : ''} aria-label="Main">
          {items.map(label => <Link key={label} href={href(label.toLowerCase())} onClick={close}
            aria-current={active === label.toLowerCase() ? 'location' : undefined}>{label}</Link>)}
        </nav>
        <Link className="btn talk" href={href('contact')} onClick={close} aria-current={active === 'contact' ? 'location' : undefined}>
          Let’s talk <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </header>
  </>
}
