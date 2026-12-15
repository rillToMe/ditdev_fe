import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { ReactNode } from 'react'

export default function Portal({ children }: { children: ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = document.createElement('div')
    // Carries the admin theme tokens so modals teleported to <body> still
    // resolve every --a-* variable and inherit the admin font.
    el.className = 'admin-portal-root'
    document.body.appendChild(el)
    setContainer(el)
    return () => { el.remove() }
  }, [])

  return container ? createPortal(children, container) : null
}
