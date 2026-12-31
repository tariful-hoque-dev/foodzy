import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { dishById, places, restById } from '../data'

export type Line = { key: string; dish: string; qty: number; unit: number; picks: string[] }
export type ToastMsg = { id: number; text: string; dish?: string; cart?: boolean }
const PROMO = { code: 'FOODZY20', rate: 0.2, cap: 150 }

/** Presentation state only: everything lives in memory and resets on reload. */
function useStoreValue() {
  const [lines, setLines] = useState<Line[]>([
    { key: 'a', dish: 'kacchi-biryani', qty: 2, unit: 480, picks: ['Half plate', 'Dhaka normal', 'Borhani, 250 ml'] },
    { key: 'b', dish: 'charcoal-seekh', qty: 1, unit: 390, picks: ['Regular', 'Extra jhal'] },
    { key: 'c', dish: 'mango-cooler', qty: 2, unit: 140, picks: ['350 ml', 'Less ice'] },
  ])
  const [promo, setPromo] = useState<string | null>(null)
  const [codes, setCodes] = useState<string[]>([])
  const [favs, setFavs] = useState<string[]>(['boro-bari', 'nori-house', 'golir-mor', 'ramen', 'singara'])
  const [place, setPlace] = useState(places[0])
  const [signedIn, setSignedIn] = useState(false)
  const [panel, setPanel] = useState<'cart' | 'search' | 'place' | 'menu' | null>(null)
  const [toast, setToast] = useState<ToastMsg | null>(null)
  const timer = useRef(0)

  const say = useCallback((text: string, extra: Partial<ToastMsg> = {}) => {
    window.clearTimeout(timer.current)
    setToast({ id: Date.now(), text, ...extra })
    timer.current = window.setTimeout(() => setToast(null), 3200)
  }, [])
  const hush = useCallback(() => setToast(null), [])

  const add = useCallback((dish: string, qty = 1, unit = dishById(dish).price, picks: string[] = []) => {
    const key = dish + '|' + picks.join('|')
    setLines((ls) => ls.some((l) => l.key === key) ? ls.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l)) : [...ls, { key, dish, qty, unit, picks }])
    say(dishById(dish).name, { dish, cart: true })
  }, [say])

  const setQty = useCallback((key: string, qty: number) =>
    setLines((ls) => (qty < 1 ? ls.filter((l) => l.key !== key) : ls.map((l) => (l.key === key ? { ...l, qty } : l)))), [])

  const toggleFav = useCallback((id: string) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])), [])

  const applyPromo = useCallback((code: string) => {
    const ok = code.trim().toUpperCase() === PROMO.code
    if (ok) setPromo(PROMO.code)
    return ok
  }, [])

  const totals = useMemo(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0)
    const subtotal = lines.reduce((n, l) => n + l.qty * l.unit, 0)
    const discount = promo ? Math.min(Math.round(subtotal * PROMO.rate), PROMO.cap) : 0
    const vat = Math.round((subtotal - discount) * 0.05)
    const delivery = Math.max(0, ...lines.map((l) => restById(dishById(l.dish).rest).fee))
    return { count, subtotal, discount, vat, delivery, total: subtotal - discount + vat + delivery }
  }, [lines, promo])

  return { lines, add, setQty, totals, promo, applyPromo, clearPromo: () => { setPromo(null); setCodes((c) => c.filter((x) => x !== PROMO.code)) }, codes, takeCode: (c: string) => setCodes((x) => [...new Set([...x, c])]), favs, toggleFav, place, setPlace, signedIn, setSignedIn, panel, setPanel, toast, say, hush }
}

const Ctx = createContext<ReturnType<typeof useStoreValue> | null>(null)
export const StoreProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>
export const useStore = () => useContext(Ctx)!
