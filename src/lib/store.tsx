import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { dishById, person, places, restById, usualPicks } from '../data'

export type Line = { key: string; dish: string; qty: number; unit: number; picks: string[] }
export type ToastMsg = { id: number; text: string; dish?: string; cart?: boolean }
export type Placed = { lines: Line[]; place: (typeof places)[number]; total: number; notes: string[] }
/** Most of one dish that fits in a cart */
export const MAX_QTY = 20
const lineKey = (dish: string, picks: string[]) => [dish, ...picks].join('|')
const PROMO = { code: 'FOODZY20', rate: 0.2, cap: 150 }

/** Presentation state only: everything lives in memory and resets on reload. */
function useStoreValue() {
  const [lines, setLines] = useState<Line[]>(() => [
    { dish: 'kacchi-biryani', qty: 2, unit: 480, picks: ['Half plate', 'Dhaka normal', 'Borhani, 250 ml'] },
    { dish: 'charcoal-seekh', qty: 1, unit: 390, picks: ['Regular', 'Extra jhal'] },
    { dish: 'mango-cooler', qty: 2, unit: 140, picks: ['350 ml', 'Less ice'] },
  ].map((l) => ({ ...l, key: lineKey(l.dish, l.picks) })))
  const [promo, setPromo] = useState<string | null>(null)
  const [codes, setCodes] = useState<string[]>([])
  const [favs, setFavs] = useState<string[]>(['boro-bari', 'nori-house', 'golir-mor', 'ramen', 'singara'])
  const [place, setPlace] = useState(places[0])
  const [me, setMe] = useState({ name: person.name, email: person.email, phone: person.phone })
  const [order, setOrder] = useState<Placed | null>(null)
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

  const add = useCallback((dish: string, qty = 1, unit = dishById(dish).price, picks = usualPicks(dishById(dish))) => {
    const key = lineKey(dish, picks)
    setLines((ls) => ls.some((l) => l.key === key) ? ls.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l)) : [...ls, { key, dish, qty, unit, picks }])
    say(dishById(dish).name, { dish, cart: true })
  }, [say])

  const setQty = useCallback((key: string, qty: number) =>
    setLines((ls) => (qty < 1 ? ls.filter((l) => l.key !== key) : ls.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)))), [])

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

  const placeOrder = (notes: string[]) => setOrder({ lines, place, total: totals.total, notes })
  const clearPromo = () => { setPromo(null); setCodes((c) => c.filter((x) => x !== PROMO.code)) }
  const emptyCart = useCallback(() => { setLines([]); setPromo(null); setCodes([]) }, [])

  return { lines, add, setQty, totals, promo, applyPromo, clearPromo, emptyCart, order, placeOrder, me, setMe, codes, takeCode: (c: string) => setCodes((x) => [...new Set([...x, c])]), favs, toggleFav, place, setPlace, signedIn, setSignedIn, panel, setPanel, toast, say, hush }
}

const Ctx = createContext<ReturnType<typeof useStoreValue> | null>(null)
export const StoreProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>
export const useStore = () => useContext(Ctx)!
