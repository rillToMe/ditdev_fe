import type { Certificate, Project } from '../types/api'

export function getContentActivity(
  projects: Pick<Project, 'created_at'>[],
  certificates: Pick<Certificate, 'created_at'>[],
  monthCount: number,
  now = new Date(),
) {
  const buckets = Array.from({ length: monthCount }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - monthCount + index + 1, 1)
    return {
      year: date.getFullYear(),
      month: date.getMonth(),
      label: date.toLocaleDateString('en-GB', { month: 'short' }),
      fullLabel: date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
      projects: 0,
      certificates: 0,
    }
  })

  for (const [items, key] of [[projects, 'projects'], [certificates, 'certificates']] as const) {
    for (const item of items) {
      const date = new Date(item.created_at)
      if (Number.isNaN(date.getTime()) || date > now) continue
      const bucket = buckets.find(entry => entry.year === date.getFullYear() && entry.month === date.getMonth())
      if (bucket) bucket[key] += 1
    }
  }

  return buckets
}
