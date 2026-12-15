'use client'

import { useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'

const Viewer = dynamic(() => import('./ModelViewer3D'), { ssr: false, loading: () => <p role="status">Loading viewer…</p> })

export function ModelPreview({ url }: { url: string }) {
  const [open, setOpen] = useState(false)
  return <section className="preview">
    <button className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close 3D viewer' : 'View 3D model'}</button>
    {open && <Viewer url={url} />}
  </section>
}

export function Gallery({ title, images }: { title: string, images: string[] }) {
  const viewer = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const move = (delta: number) => setIndex(current => (current + delta + images.length) % images.length)
  const label = (i: number) => title + ' screenshot ' + (i + 1)
  return <section className="gallery" data-reveal="">
    <h2>Screenshots</h2>
    <div className="shots">
      {images.map((url, i) => <button key={url} aria-haspopup="dialog" onClick={() => { setIndex(i); viewer.current?.showModal() }}>
        <img loading="lazy" src={url} alt={label(i)} />
      </button>)}
    </div>
    <dialog ref={viewer} className="lightbox" aria-label={title + ' screenshots'}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}
      onKeyDown={event => {
      if (event.key === 'ArrowLeft') move(-1)
      if (event.key === 'ArrowRight') move(1)
    }}>
      <img src={images[index]} alt={label(index)} />
      <div>
        <button onClick={() => viewer.current?.close()} aria-label="Close gallery"><X /></button>
        {images.length > 1 && <>
          <button onClick={() => move(-1)} aria-label="Previous image"><ArrowLeft /></button>
          <span aria-live="polite">{index + 1} / {images.length}</span>
          <button onClick={() => move(1)} aria-label="Next image"><ArrowRight /></button>
        </>}
      </div>
    </dialog>
  </section>
}
