import 'server-only'
import { cache } from 'react'
import { archiveProjects, archiveTimeline } from '../data/archive'
import { publicProfile } from '../data/site'
import type {
  ApiResponse, Certificate, GitHubActivityResponse, Profile, Project, Stat, TimelineEntry,
} from '../types/api'

export { archiveProjects }

const apiUrl = (process.env.API_URL || 'http://localhost:2817/api').replace(/\/+$/, '')

async function read<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${apiUrl}/${path}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(2500),
    })
    if (!response.ok) return null
    return await response.json() as T
  } catch {
    return null
  }
}

// Keep a successful, intentionally empty list distinct from an unavailable endpoint.
async function list<T>(path: string): Promise<T[] | null> {
  const result = await read<ApiResponse<T[]>>(path)
  return result?.success && Array.isArray(result.data) ? result.data : null
}

export const getProfile = cache(async () => {
  const result = await read<ApiResponse<Profile>>('profile')
  return publicProfile(result?.success ? result.data : undefined)
})

export const getProjects = cache(async (): Promise<Project[]> => {
  const projects = await list<Project>('projects')
  return projects?.length ? projects : archiveProjects
})

export const getProjectById = cache(async (id: number): Promise<Project | null> => {
  if (!Number.isSafeInteger(id)) return null
  if (id < 0) return archiveProjects.find(project => project.id === id) ?? null
  const result = await read<ApiResponse<Project>>(`projects/${id}`)
  return result?.success && result.data?.id === id ? result.data : null
})

export const getTimeline = cache(async (category: TimelineEntry['category']): Promise<TimelineEntry[]> => {
  return (await list<TimelineEntry>('journey?category=' + category) ?? archiveTimeline).filter(entry => entry.category === category)
})

export const getCertificates = cache(() => list<Certificate>('certificates'))

export const getStats = cache(async (): Promise<Stat[]> => {
  return await list<Stat>('stats') ?? []
})

export const getActivity = cache(async (): Promise<GitHubActivityResponse | null> => {
  const activity = await read<GitHubActivityResponse>('github/activity')
  return activity?.user && Array.isArray(activity.events) && Array.isArray(activity.repos)
    ? activity : null
})
