import type { MetadataRoute } from 'next'
import { getProjects } from '../src/lib/portfolio'
import { SITE } from '../src/data/site'
import { slugifyTitle } from '../src/utils/slug'

export const revalidate = 60

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects()
  return [
    { url: SITE.url, changeFrequency: 'weekly', priority: 1 },
    ...(projects ?? []).map(project => ({
      url: `${SITE.url}/projects/${slugifyTitle(project.title)}`,
      ...(project.updated_at ? { lastModified: project.updated_at } : {}),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ]
}

