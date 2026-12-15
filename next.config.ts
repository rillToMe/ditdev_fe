import type { NextConfig } from 'next'

const apiUrl = (process.env.API_URL || 'http://localhost:2817/api').replace(/\/+$/, '')
const backendOrigin = new URL(apiUrl).origin

const nextConfig: NextConfig = {
  devIndicators: false,
  experimental: { proxyClientMaxBodySize: '16mb' },
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${apiUrl}/:path*` },
      { source: '/uploads/:path*', destination: `${backendOrigin}/uploads/:path*` },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*\\.(png|jpg|jpeg|svg|ico|pdf|woff2|cur)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
      {
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ]
  },
}

export default nextConfig

