import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type InputHTMLAttributes, type KeyboardEvent as KeyPress, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, Check, Heart, Minus, Plus, Star, Trash2, X } from 'lucide-react'
import type { PlateShot } from '../data'
import { MAX_QTY, useStore } from '../lib/store'
import { flipTheme, useTheme } from '../lib/theme'
import { Hat } from './logo'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/* ---------- Photos ---------- */
export const url = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=72`
const srcSet = (id: string) => [240, 400, 640, 900, 1300, 1900].map((w) => `${url(id, w)} ${w}w`).join(', ')

type PhotoProps = { id: string; alt: string; sizes?: string; className?: string; eager?: boolean; style?: CSSProperties }

/** Responsive photo with a shimmer while it loads and a branded fallback if it cannot load. */
export function Photo({ id, alt, sizes = '100vw', className, eager, style }: PhotoProps) {
  const [state, setState] = useState<'wait' | 'ok' | 'bad'>('wait')
  if (state === 'bad') return <div role="img" aria-label={alt} className={cx('grid place-items-center bg-brand-soft text-brand', className)}><Hat className="w-12 opacity-60" /></div>
  return (
    <img ref={(el) => { if (el?.complete && el.naturalWidth && state === 'wait') setState('ok') }}
      src={url(id, 800)} srcSet={srcSet(id)} sizes={sizes} alt={alt} style={style} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'}
      onLoad={() => setState('ok')} onError={() => setState('bad')} className={cx('object-cover', state === 'wait' && 'skeleton', className)} />
  )
}

/** Cuts a plate out of an overhead photo, so it can sit on any colour. `size` is the rendered width for picking a file. */
export function Plate({ shot, size, className, alt = '', eager }: { shot: PlateShot; size: number; className?: string; alt?: string; eager?: boolean }) {
  const w = 1 / (2 * shot.r)
  return (
    <span className={cx('relative block aspect-square overflow-hidden rounded-full', className)}>
      <img src={url(shot.id, 900)} srcSet={srcSet(shot.id)} sizes={`${Math.round(size * w)}px`} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'}
        className="absolute h-auto max-w-none" style={{ width: `${w * 100}%`, left: `${(0.5 - shot.cx * w) * 100}%`, top: `${(0.5 - shot.cy * w) * 100}%` }} />
    </span>
  )
}

/* ---------- Motion ---------- */
/** Fades a block up once as it scrolls into view. Plain markup when the visitor prefers less motion. */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  if (useReducedMotion()) return <div className={className}>{children}</div>
  return <motion.div className={className} initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -60px' }} transition={{ duration: 0.55, delay, ease: [0.2, 0.7, 0.2, 1] }}>{children}</motion.div>
}

/* ---------- Buttons ---------- */
const kinds = {
  primary: 'bg-brand text-coal hover:bg-brand-hover active:bg-[#f45f28]',
  dark: 'bg-solid text-on-solid hover:bg-solid-hover',
  light: 'bg-card text-ink shadow-card hover:bg-cream',
  line: 'border-[1.5px] border-line bg-card hover:border-ink',
  soft: 'bg-brand-soft text-ink hover:bg-brand-soft-hover',
  ghost: 'hover:bg-cream',
}
export type Kind = keyof typeof kinds
export const btn = (kind: Kind = 'primary', className = '') =>
  cx('inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-semibold whitespace-nowrap transition duration-150 active:scale-[.98] disabled:pointer-events-none disabled:opacity-45', kinds[kind], className)

export const Button = ({ kind, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: Kind }) => <button type="button" {...p} className={btn(kind, className)} />

/** Main call to action: the arrow sits in its own coin and slides on hover. */
export const Cta = ({ to, kind = 'primary', children, className }: { to: string; kind?: Kind; children: ReactNode; className?: string }) => (
  <Link to={to} className={btn(kind, cx('group/cta min-h-14 !pr-2 !pl-7 text-[17px]', className))}>
    {children}
    <span className={cx('ml-2 grid size-10 place-items-center overflow-hidden rounded-full transition', kind === 'dark' ? 'bg-brand text-coal' : 'bg-solid text-on-solid')}><ArrowRight className="size-5 transition duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-rotate-45" /></span>
  </Link>
)

export const IconButton = ({ label, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) => (
  <button type="button" aria-label={label} title={label} {...p} className={cx('grid size-11 shrink-0 place-items-center rounded-full bg-card transition hover:bg-cream active:scale-95', className)} />
)

/** Day and night. The sun is a plate with eight paper checks around it; at night someone has taken a bite. */
export function ThemeButton({ className }: { className?: string }) {
  const dark = useTheme() === 'dark', id = useId()
  return (
    <IconButton label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={flipTheme} className={cx('theme-btn', className)}>
      <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden="true">
        <mask id={id}><rect width="24" height="24" fill="#fff" /><circle className="bite" cx="16.5" cy="7.500" r="6.500" fill="#000" /></mask>
        <circle className="disc" cx="12" cy="12" r="5" mask={`url(#${id})`} />
        <g className="rays">{Array.from({ length: 8 }, (_, i) => <rect key={i} x="10.900" y="1.600" width="2.200" height="2.200" transform={`rotate(${i * 45} 12 12)`} />)}</g>
      </svg>
    </IconButton>
  )
}

export function FavButton({ id, name, className }: { id: string; name: string; className?: string }) {
  const { favs, toggleFav } = useStore()
  const on = favs.includes(id)
  return (
    <IconButton label={on ? `Remove ${name} from favourites` : `Save ${name} to favourites`} aria-pressed={on} onClick={() => toggleFav(id)} className={cx('shadow-card', className)}>
      <Heart key={String(on)} className={cx('size-5', on && 'bump fill-brand text-brand')} />
    </IconButton>
  )
}

export function Stepper({ qty, onChange, small, removable }: { qty: number; onChange: (n: number) => void; small?: boolean; removable?: boolean }) {
  const b = cx('grid place-items-center rounded-full transition hover:bg-brand-soft active:scale-90 disabled:opacity-35 disabled:hover:bg-transparent', small ? 'size-10' : 'size-12')
  return (
    <div className="inline-flex shrink-0 items-center rounded-full border-[1.5px] border-line bg-card p-0.5">
      <button type="button" className={b} aria-label={removable && qty === 1 ? 'Remove item' : 'One less'} disabled={!removable && qty <= 1} onClick={() => onChange(qty - 1)}>
        {removable && qty === 1 ? <Trash2 className="size-4" /> : <Minus className="size-4" />}
      </button>
      <span className="num w-7 text-center" aria-live="polite">{qty}</span>
      <button type="button" className={b} aria-label="One more" disabled={qty >= MAX_QTY} onClick={() => onChange(qty + 1)}><Plus className="size-4" /></button>
    </div>
  )
}

/** Arrow keys for a row of tabs or radio buttons: moves to the next one and picks it. */
export const arrows = (e: KeyPress<HTMLElement>) => {
  const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key]
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>('[role=radio],[role=tab]')], at = all.indexOf(document.activeElement as HTMLElement)
  if (!step || at < 0) return
  e.preventDefault(); const next = all[(at + step + all.length) % all.length]; next.focus(); next.click()
}

/* ---------- Small pieces ---------- */
export const Rating = ({ value, count, className }: { value: number; count?: number; className?: string }) => (
  <span className={cx('inline-flex items-center gap-1 text-sm font-semibold', className)}><Star className="size-4 fill-sun text-sun" aria-hidden="true" />{value.toFixed(1)}{count != null && <span className="font-normal text-mute">({count.toLocaleString('en-US')})</span>}</span>
)

export const Chip = ({ on, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean }) => (
  <button type="button" aria-pressed={on} {...p} className={cx('inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] px-4.5 text-[15px] font-medium whitespace-nowrap transition active:scale-[.97]', on ? 'border-ink bg-solid text-on-solid' : 'border-line bg-card hover:border-ink', className)} />
)

export const TextLink = ({ to, children, light }: { to: string; children: ReactNode; light?: boolean }) => (
  <Link to={to} className={cx('group/l inline-flex min-h-11 shrink-0 items-center gap-1.5 font-semibold', light && 'text-white')}>{children}<ArrowRight className="size-[18px] text-brand transition group-hover/l:translate-x-1" /></Link>
)

export const SectionHead = ({ title, sub, to, link, center, light }: { title: string; sub?: string; to?: string; link?: string; center?: boolean; light?: boolean }) => (
  <div className={cx('mb-7 gap-6 md:mb-10', center ? 'text-center' : 'flex items-end justify-between')}>
    <div>
      <h2 className="display text-[30px] md:text-[46px]">{title}</h2>
      {sub && <p className={cx('mt-3 max-w-[56ch] md:text-lg', center && 'mx-auto', light ? 'text-white/75' : 'text-ink-soft')}>{sub}</p>}
    </div>
    {to && link && <TextLink to={to} light={light}>{link}</TextLink>}
  </div>
)

/** Switch between the sample restaurants you can order from and every real place in the city */
export const Segments = ({ at }: { at: 'order' | 'dhaka' }) => (
  <nav aria-label="Which places" className="inline-flex max-w-full rounded-full bg-well p-1 text-ink">
    {([['order', '/restaurants', 'Order now'], ['dhaka', '/dhaka', 'All of Dhaka']] as const).map(([k, to, t]) => <Link key={k} to={to} aria-current={k === at ? 'page' : undefined} className={cx('grid min-h-11 place-items-center rounded-full px-5 text-[15px] font-semibold whitespace-nowrap transition', k === at ? 'bg-card shadow-card' : 'text-ink-soft hover:text-ink')}>{t}</Link>)}
  </nav>
)

export function Tick({ on, round }: { on: boolean; round?: boolean }) {
  return <span aria-hidden="true" className={cx('grid size-6 shrink-0 place-items-center border-2 transition', round ? 'rounded-full' : 'rounded-lg', on ? 'border-brand bg-brand text-coal' : 'border-edge bg-card')}>{on && <Check className="size-4" strokeWidth={3} />}</span>
}

/** Labelled input. Pass `check` to validate on blur; it returns a message, or nothing when the value is fine. */
export function Field({ label, hint, className, check, onBlur, onChange, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode; check?: (v: string) => string | undefined }) {
  const id = useId()
  const [error, setError] = useState<string>()
  const why = (v: string) => (v && p.required && !v.trim() ? `${label} is needed here.` : (v && check?.(v)) || '')
  return (
    <div className={className}>
      <div className="mb-1.5 flex justify-between gap-3 text-[15px]"><label htmlFor={id} className="font-semibold">{label}</label>{hint}</div>
      <input id={id} ref={(el) => el?.setCustomValidity(why(el.value))} className="field" aria-invalid={!!error} aria-describedby={error ? id + 'e' : undefined}
        onBlur={(e) => { if (e.target.value) setError(why(e.target.value) || undefined); onBlur?.(e) }}
        onInvalid={(e) => { e.preventDefault(); const t = e.currentTarget; setError(t.value ? why(t.value) || t.validationMessage : `${label} is needed here.`); if (t.form?.querySelector(':invalid') === t) t.focus() }}
        onChange={(e) => { e.target.setCustomValidity(why(e.target.value)); setError(undefined); onChange?.(e) }} {...p} />
      {error && <p id={id + 'e'} role="alert" className="mt-1.5 text-sm font-medium text-alert">{error}</p>}
    </div>
  )
}
export const isEmail = (v: string) => (/^\S+@\S+\.\S+$/.test(v) ? undefined : 'That does not look like an email. Try name@example.com.')

/** Bangladeshi mobile numbers, with or without +88, in English or Bangla digits. */
export const isPhone = (v: string) => {
  const n = v.replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x9e6)).replace(/[\s().-]/g, '').replace(/^\+?88(?=0)/, '')
  return !/^\d{11}$/.test(n) ? 'A phone number here has 11 digits.' : /^01[3-9]/.test(n) ? undefined : 'A mobile number here starts with 013 to 019.'
}

export function Toggle({ label, note, start }: { label: string; note: string; start?: boolean }) {
  const [on, setOn] = useState(!!start)
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => setOn(!on)} className="flex w-full items-center justify-between gap-6 py-4.5 text-left">
      <span><span className="block font-semibold">{label}</span><span className="block text-sm text-mute">{note}</span></span>
      <span className={cx('flex h-8 w-13 shrink-0 items-center rounded-full p-1 transition', on ? 'bg-leaf' : 'bg-edge')}><span className={cx('size-6 rounded-full bg-card shadow transition-transform', on && 'translate-x-5')} /></span>
    </button>
  )
}

export const Empty = ({ title, text, top, children }: { title: string; text: string; top?: boolean; children?: ReactNode }) => {
  const H = top ? 'h1' : 'h2'
  return (
  <div className="paper-print grid justify-items-center rounded-[28px] bg-cream px-6 py-16 text-center md:py-24">
    <span className="grid size-24 place-items-center rounded-full bg-card text-brand shadow-card"><Hat className="w-14" /></span>
    <H className="display mt-6 text-[30px] md:text-[38px]">{title}</H><p className="mt-3 max-w-[38ch] text-ink-soft">{text}</p>
    {children && <div className="mt-7 flex flex-wrap justify-center gap-3">{children}</div>}
  </div>
  )
}

/** Shown while a page's code is on its way. */
export const PageSkeleton = () => (
  <div className="wrap py-10 md:py-16" role="status" aria-label="Loading">
    <div className="skeleton h-12 w-3/5 max-w-md rounded-2xl" /><div className="skeleton mt-4 h-5 w-2/5 max-w-xs rounded-full" />
    <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <div key={i} className="overflow-hidden rounded-card bg-card p-3"><div className="skeleton aspect-[5/4] rounded-2xl" /><div className="skeleton mt-4 h-5 w-4/5 rounded-full" /><div className="skeleton mt-2 h-4 w-1/2 rounded-full" /><div className="skeleton mt-6 h-10 w-full rounded-full" /></div>)}</div>
  </div>
)

/* ---------- Dialogs ---------- */
export function Sheet({ open, onClose, title, side, bare, children, foot }: { open: boolean; onClose: () => void; title: string; side?: 'right' | 'top'; bare?: boolean; children: ReactNode; foot?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null), from = useRef<EventTarget>(null)
  useEffect(() => {
    const el = ref.current!
    if (!open) { if (el.open) el.close(); return }
    if (!el.open) el.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = '' }
  }, [open])
  return (
    <dialog ref={ref} className="sheet" data-side={side} aria-label={title} onClose={onClose} onPointerDown={(e) => { from.current = e.target }} onClick={(e) => e.target === ref.current && from.current === ref.current && onClose()}>
      {!side && <div className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-line sm:hidden" />}
      {!bare && <div className="flex items-center justify-between gap-4 px-5 pt-3 pb-3 sm:px-7 sm:pt-6">
        <h2 className="display text-[26px]">{title}</h2>
        <IconButton label="Close" onClick={onClose} className="-mr-2"><X className="size-5" /></IconButton>
      </div>}
      <div className={cx('min-h-0 flex-auto overflow-y-auto overscroll-contain', !bare && 'px-5 pb-6 sm:px-7')}>{children}</div>
      {foot && <div className="shrink-0 border-t border-line px-5 py-4 pb-[calc(16px+env(safe-area-inset-bottom))] sm:px-7">{foot}</div>}
    </dialog>
  )
}

export function Dropdown({ label, trigger, className, panelClass, children }: { label: string; trigger: ReactNode; className?: string; panelClass?: string; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); ref.current?.querySelector('button')?.focus() } }
    document.addEventListener('pointerdown', out); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc) }
  }, [open])
  return (
    <div ref={ref} className="relative" onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className={className}>{trigger}</button>
      <div className={cx('absolute top-[calc(100%+10px)] right-0 z-50 min-w-60 origin-top-right rounded-card border border-line bg-card p-2 shadow-lift transition duration-200', open ? 'visible opacity-100' : 'invisible -translate-y-2 scale-[.97] opacity-0', panelClass)}>
        {children(() => setOpen(false))}
      </div>
    </div>
  )
}
export const menuItem = 'flex min-h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-left text-[15px] font-medium transition hover:bg-cream'
