import Link from 'next/link'

export default function NotFound() {
  return <main className="folio lost">
    <img src="/icon.svg" alt="" width="80" />
    <h1>404</h1>
    <p>We couldn’t find this page.</p>
    <Link href="/" className="btn">Back to the portfolio</Link>
  </main>
}
