import type { Profile } from '../types/api'

export const SITE = {
  name: 'Rahmat Aditya',
  firstName: 'Rahmat',
  lastName: 'Aditya',
  handle: '@adit',
  role: 'Game Developer & Web Developer',
  url: 'https://ditdev.kyuzenstudio.com',
} as const

export function publicProfile(profile?: Profile) {
  const data = profile ?? {
    location: 'Sumatera Barat, Indonesia', email: 'contact@kyuzenstudio.com',
    github: 'rillToMe', tiktok: 'goodvibes_music28', instagram: 'rill_lyrics', available: null,
  }
  const socials = [
    { id: 'github', label: 'GitHub', href: `https://github.com/${data.github}` },
    { id: 'tiktok', label: 'TikTok', href: `https://www.tiktok.com/@${data.tiktok}` },
    { id: 'instagram', label: 'Instagram', href: `https://www.instagram.com/${data.instagram}/` },
  ] as const
  return { ...data, socials }
}

export type PublicProfile = ReturnType<typeof publicProfile>

