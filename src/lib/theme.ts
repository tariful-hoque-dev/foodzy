import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'
const KEY = 'foodzy-theme'
const root = document.documentElement
const subs = new Set<() => void>()
const read = (): Theme => (root.dataset.theme === 'dark' ? 'dark' : 'light')

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function apply(t: Theme) {
  root.dataset.theme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#141110' : '#FAFAF8')
  try { localStorage.setItem(KEY, t) } catch { /* private window: the choice lasts until reload */ }
  subs.forEach((f) => f())
}

/** Switches day and night. Where the browser can, a sheet of checked wrap paper sweeps across the screen. */
export function flipTheme() {
  const next: Theme = read() === 'dark' ? 'light' : 'dark'
  if (!document.startViewTransition || calm() || document.visibilityState !== 'visible') return apply(next)
  root.dataset.wipe = ''
  document.startViewTransition(() => apply(next)).finished.finally(() => delete root.dataset.wipe)
}

export const useTheme = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, read)
