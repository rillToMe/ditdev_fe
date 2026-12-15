export const SITE = {
  name: 'Rahmat Aditya',
  firstName: 'Rahmat',
  lastName: 'Aditya',
  handle: '@adit',
  role: 'Game Developer & Web Developer',
  location: 'Sumatera Barat, Indonesia',
  email: 'contact@kyuzenstudio.com',
  url: 'https://ditdev.kyuzenstudio.com',
  githubUser: 'rillToMe',
} as const

export const SOCIALS = [
  { id: 'github',    label: 'GitHub',    href: 'https://github.com/rillToMe',               value: 'rillToMe' },
  { id: 'tiktok',    label: 'TikTok',    href: 'https://www.tiktok.com/@goodvibes_music28', value: '@goodvibes_music28' },
  { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/rill_lyrics/',    value: '@rill_lyrics' },
] as const

export type SocialId = (typeof SOCIALS)[number]['id']

