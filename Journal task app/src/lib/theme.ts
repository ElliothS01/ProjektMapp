import { useEffect } from 'react'
import { useStoredState } from './storage'

export type Theme = 'light' | 'dark'

const systemTheme = (): Theme =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

/**
 * Light/dark theme, saved in localStorage. The first visit follows the system
 * setting. index.html applies the saved theme before React loads so the page
 * doesn't flash.
 */
export function useTheme() {
  const [theme, setTheme] = useStoredState<Theme>('app-theme', systemTheme, (raw) =>
    raw === 'light' || raw === 'dark' ? raw : systemTheme(),
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#16171a' : '#ffffff')
  }, [theme])

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  return [theme, toggle] as const
}
