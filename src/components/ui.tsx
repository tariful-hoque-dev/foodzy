import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Heart, Minus, Plus, Star, Trash2, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { Hat } from './logo'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/* ---------- Photo ---------- */
const url = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=72`

export function Photo({ id, alt, sizes = '100vw', className, eager, style }: { id: string; alt: string; sizes?: string; className?: string; eager?: boolean; style?: CSSProperties }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <div role="img" aria-label={alt} className={cx('grid place-items-center bg-cream text-brand', className)}><Hat className="w-12 opacity-60" /></div>
  return (
    <img src={url(id, 800)} srcSet={[240, 400, 640, 900, 1300, 1900].map((w) => `${url(id, w)} ${w}w`).join(', ')} sizes={sizes} alt={alt} style={style}
      loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} onError={() => setFailed(true)} className={cx('bg-[#ece7de] object-cover', className)} />
  )
}

/* ---------- Buttons ---------- */
const kinds = {
  primary: 'bg-brand text-ink hover:bg-brand-hover active:bg-[#f45f28]',
  dark: 'bg-ink text-white hover:bg-[#36373b]',
  line: 'border-[1.5px] border-line bg-white hover:border-ink',
  soft: 'bg-cream text-ink hover:bg-[#ffeeda]',
}
export const btn = (kind: keyof typeof kinds = 'primary', className = '') =>
  cx('inline-flex min-h-12 items-center justify-center gap-2 rounded-ctl px-6 font-semibold transition duration-150 active:scale-[.98] disabled:pointer-events-none disabled:opacity-45', kinds[kind], className)

export const Button = ({ kind, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: keyof typeof kinds }) => <button type="button" {...p} className={btn(kind, className)} />

export const IconButton = ({ label, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) => (
  <button type="button" aria-label={label} title={label} {...p} className={cx('grid size-11 shrink-0 place-items-center rounded-full bg-white transition hover:bg-cream active:scale-95', className)} />
)

export function FavButton({ id, name, className }: { id: string; name: string; className?: string }) {
  const { favs, toggleFav } = useStore()
  const on = favs.includes(id)
  return (
    <IconButton label={on ? `Remove ${name} from favourites` : `Save ${name} to favourites`} aria-pressed={on} onClick={() => toggleFav(id)} className={cx('shadow-card', className)}>
      <Heart className={cx('size-5 transition', on && 'scale-110 fill-brand text-brand')} />
    </IconButton>
  )
}

export function Stepper({ qty, onChange, small, removable }: { qty: number; onChange: (n: number) => void; small?: boolean; removable?: boolean }) {
  const b = cx('grid place-items-center rounded-[10px] transition hover:bg-cream active:scale-90 disabled:opacity-35', small ? 'size-10' : 'size-12')
  return (
    <div className="inline-flex shrink-0 items-center rounded-ctl border-[1.5px] border-line bg-white">
      <button type="button" className={b} aria-label={removable && qty === 1 ? 'Remove item' : 'One less'} disabled={!removable && qty <= 1} onClick={() => onChange(qty - 1)}>
        {removable && qty === 1 ? <Trash2 className="size-4" /> : <Minus className="size-4" />}
      </button>
      <span className="num w-7 translate-y-px text-center text-lg" aria-live="polite">{qty}</span>
      <button type="button" className={b} aria-label="One more" onClick={() => onChange(qty + 1)}><Plus className="size-4" /></button>
    </div>
  )
}

/* ---------- Small pieces ---------- */
export const Rating = ({ value, count }: { value: number; count?: number }) => (
  <span className="inline-flex items-center gap-1 text-sm font-semibold"><Star className="size-4 fill-brand text-brand" aria-hidden="true" />{value.toFixed(1)}{count != null && <span className="font-normal text-mute">({count.toLocaleString('en-US')})</span>}</span>
)

export const Chip = ({ on, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean }) => (
  <button type="button" aria-pressed={on} {...p} className={cx('inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] px-4 text-[15px] font-medium whitespace-nowrap transition active:scale-[.97]', on ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink', className)} />
)

export const SectionHead = ({ title, sub, to, link }: { title: string; sub?: string; to?: string; link?: string }) => (
  <div className="mb-6 flex items-end justify-between gap-6 md:mb-8">
    <div>
      <h2 className="display text-[32px] md:text-[44px]">{title}</h2>
      {sub && <p className="mt-2 max-w-[52ch] text-ink-soft">{sub}</p>}
    </div>
    {to && <Link to={to} className="group/l inline-flex min-h-11 shrink-0 items-center font-semibold"><span className="border-b-2 border-brand pb-0.5 transition group-hover/l:border-ink">{link}</span></Link>}
  </div>
)

export function Tick({ on, round }: { on: boolean; round?: boolean }) {
  return <span aria-hidden="true" className={cx('grid size-6 shrink-0 place-items-center border-2 transition', round ? 'rounded-full' : 'rounded-[7px]', on ? 'border-brand bg-brand text-ink' : 'border-[#c9c5bd] bg-white')}>{on && <Check className="size-4" strokeWidth={3} />}</span>
}

export function Field({ label, hint, className, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode }) {
  const id = useId()
  return (
    <div className={className}>
      <div className="mb-1.5 flex justify-between gap-3 text-[15px]"><label htmlFor={id} className="font-semibold">{label}</label>{hint}</div>
      <input id={id} className="field" {...p} />
    </div>
  )
}

export function Toggle({ label, note, start }: { label: string; note: string; start?: boolean }) {
  const [on, setOn] = useState(!!start)
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => setOn(!on)} className="flex w-full items-center justify-between gap-6 py-4 text-left">
      <span><span className="block font-semibold">{label}</span><span className="block text-sm text-mute">{note}</span></span>
      <span className={cx('flex h-8 w-13 shrink-0 items-center rounded-full p-1 transition', on ? 'bg-leaf' : 'bg-[#cfcbc3]')}><span className={cx('size-6 rounded-full bg-white shadow transition-transform', on && 'translate-x-5')} /></span>
    </button>
  )
}

/* ---------- Sheet: dialog on desktop, bottom sheet on phones ---------- */
export function Sheet({ open, onClose, title, children, foot }: { open: boolean; onClose: () => void; title: string; children: ReactNode; foot?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-line sm:hidden" />
      <div className="flex items-center justify-between gap-4 px-5 pt-3 pb-3 sm:px-7 sm:pt-6">
        <h2 className="display text-[28px]">{title}</h2>
        <IconButton label="Close" onClick={onClose} className="-mr-2"><X className="size-5" /></IconButton>
      </div>
      <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-6 sm:px-7">{children}</div>
      {foot && <div className="shrink-0 border-t border-line px-5 py-4 sm:px-7">{foot}</div>}
    </dialog>
  )
}

/* ---------- Dropdown ---------- */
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
    <div ref={ref} className="relative">
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className={className}>{trigger}</button>
      <div className={cx('absolute top-[calc(100%+8px)] right-0 z-50 min-w-56 origin-top-right rounded-card border border-line bg-white p-2 shadow-lift transition duration-150', open ? 'visible opacity-100' : 'invisible -translate-y-1 scale-[.98] opacity-0', panelClass)}>
        {children(() => setOpen(false))}
      </div>
    </div>
  )
}
export const menuItem = 'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-medium transition hover:bg-cream'
