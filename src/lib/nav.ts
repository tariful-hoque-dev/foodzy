import { useLayoutEffect } from 'react'
import { useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom'

/** The path without a slash at the end, so /offers/ and /offers are the same page. */
export const usePath = () => useLocation().pathname.replace(/\/+$/, '') || '/'

/** Goes back, or to `fallback` when this page was opened straight from a link. */
export function useBack(fallback: string) {
  const go = useNavigate(), { key } = useLocation()
  return () => (key === 'default' ? go(fallback, { replace: true }) : go(-1))
}

/** Reads and writes filters kept in the address. Writing never moves the page. */
export function useParam() {
  const [params, setParams] = useSearchParams()
  const set = (k: string, v: string | null) => {
    const n = new URLSearchParams(window.location.search) // the live address, so two quick taps never undo each other
    if ((n.get(k) || null) === v) return
    if (v) n.set(k, v); else n.delete(k)
    setParams(n, { replace: true })
  }
  return [params, set, setParams] as const
}

const spots = new Map<string, number>()
let last = { path: '', url: '' }

/** New pages open at the top, Back returns to where the visitor was, and a changed filter leaves the page still. */
export function useScroll() {
  const { key, hash, search } = useLocation(), path = usePath(), how = useNavigationType()
  useLayoutEffect(() => {
    const was = last, url = path + search + hash
    last = { path, url }
    let raf = 0
    const y = how === 'POP' ? spots.get(key) : undefined
    if (y !== undefined) {
      // hold the spot while late content arrives, unless the visitor takes over
      const end = performance.now() + 700, free = () => { cancelAnimationFrame(raf); raf = -1 }
      const step = () => { if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y, behavior: 'instant' }); if (raf !== -1 && performance.now() < end) raf = requestAnimationFrame(step) }
      for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) window.addEventListener(e, free, { once: true, passive: true })
      step()
    } else if (how !== 'REPLACE' || path !== was.path || url === was.url) {
      const el = hash && document.getElementById(hash.slice(1))
      if (el) el.scrollIntoView(); else window.scrollTo({ top: 0, behavior: 'instant' })
    }
    const save = () => spots.set(key, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', save) }
  }, [key])
}
