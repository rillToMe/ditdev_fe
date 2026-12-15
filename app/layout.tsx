import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { SITE } from '../src/data/site'
import './globals.css'

const title = SITE.name + ' — Game & Web Developer'
const description = 'Games, web applications and experiments by Rahmat Aditya, a developer from Sumatera Barat, Indonesia.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: title, template: '%s | Rahmat Aditya' },
  description,
  authors: [{ name: SITE.name }],
  icons: { icon: '/icon.svg' },
  openGraph: { type: 'website', url: SITE.url, title, description, images: ['/og-image.png'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
}
export const viewport: Viewport = { themeColor: '#b8e8ff' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preload" href="/fonts/manrope-latin-variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  )
}
