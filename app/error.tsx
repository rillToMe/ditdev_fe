'use client'

import Link from 'next/link'

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <main className="folio lost">
    <h1>Something went wrong.</h1>
    <p>This page couldn’t load.</p>
    <button className="btn" onClick={retry}>Try again</button>
    <Link href="/">Back to the portfolio</Link>
  </main>
}
