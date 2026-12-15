import type { MetadataRoute } from 'next'
import { SITE } from '../src/data/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin', '/admin/', '/api/'] },
      { userAgent: ['GPTBot', 'ChatGPT-User', 'Google-Extended', 'CCBot', 'anthropic-ai', 'ClaudeBot', 'Bytespider'], disallow: '/' },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
  }
}
