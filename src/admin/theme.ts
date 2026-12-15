// Tiny theme helper for the admin console.
// The class lives on <html> so it also reaches modals teleported to <body>.
// Portfolio styles never reference the --a-* tokens, so this is safe.

export type Theme = 'light' | 'dark'

const KEY = 'admin_theme_v2'

export function getStoredTheme(): Theme {
  try {
    return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('admin-light', theme === 'light')
  document.documentElement.classList.toggle('admin-dark', theme === 'dark')
  try { localStorage.setItem(KEY, theme) } catch { /* ignore */ }
}

export function clearTheme() {
  document.documentElement.classList.remove('admin-light', 'admin-dark')
}
