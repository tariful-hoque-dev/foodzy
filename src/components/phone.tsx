import type { ReactNode } from 'react'
import { Bike, Check, ChevronDown, Search, ShoppingBag } from 'lucide-react'
import { categories, dishById, taka } from '../data'
import { MapArt } from './map'
import { Badge } from './logo'
import { cx, Photo } from './ui'

const Frame = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div aria-hidden="true" className={cx('w-[262px] shrink-0 rounded-[44px] bg-night p-2.5 shadow-lift', className)}><div className="relative h-[530px] overflow-hidden rounded-[35px] bg-paper text-[12px] leading-tight text-ink">{children}</div></div>
)

/** Small pictures of FOODZY's own phone screens */
export const PhoneHome = ({ className }: { className?: string }) => (
  <Frame className={className}>
    <div className="bg-brand px-4 pt-5 pb-5"><div className="flex items-center gap-2"><Badge className="size-8" /><span><span className="flex items-center gap-1 text-[10px]">Deliver to Home<ChevronDown className="size-3" /></span><b>Road 7, Dhanmondi</b></span></div>
      <p className="display mt-4 text-[22px]">Delicious food, delivered.</p>
      <div className="mt-3 flex h-9 items-center gap-2 rounded-full bg-card px-3 text-mute"><Search className="size-3.5" />Search food</div></div>
    <div className="flex gap-2.5 px-4 pt-4">{categories.slice(0, 5).map((c) => <span key={c.id} className="shrink-0 text-center text-[10px] font-semibold"><Photo id={c.photo} alt="" sizes="48px" className="mb-1 size-12 rounded-full" />{c.name}</span>)}</div>
    <div className="grid grid-cols-2 gap-2.5 px-4 pt-4">{['kacchi-biryani', 'classic-smash', 'pepperoni', 'chocolate-cake'].map((id) => { const d = dishById(id); return <div key={id} className="rounded-2xl bg-card p-1.5 shadow-card"><Photo id={d.photo} alt="" sizes="110px" className="h-[72px] w-full rounded-xl" /><p className="mt-1.5 truncate px-1 font-bold">{d.name}</p><p className="num px-1 pt-0.5 pb-1">{taka(d.price)}</p></div> })}</div>
    <div className="absolute inset-x-0 bottom-0 grid h-14 place-items-center rounded-t-2xl bg-card shadow-lift"><span className="grid size-10 place-items-center rounded-full bg-solid text-on-solid"><ShoppingBag className="size-4" /></span></div>
  </Frame>
)

export const PhoneTrack = ({ className }: { className?: string }) => (
  <Frame className={className}>
    <MapArt className="h-[250px] w-full" />
    <div className="relative -mt-6 rounded-t-[26px] bg-paper px-5 pt-5">
      <p className="font-bold text-leaf-ink">On the way</p><p className="display mt-1 text-[40px]">18 min</p><p className="mt-1 text-ink-soft">until dinner is at your gate</p>
      <div className="mt-4 grid grid-cols-4 gap-1">{['bg-leaf', 'bg-leaf', 'bg-brand', 'bg-line'].map((c, i) => <i key={i} className={cx('h-1.5 rounded-full', c)} />)}</div>
      <div className="mt-5 space-y-3">{[[Check, 'Out of the kitchen', '8:01 PM', 'bg-leaf text-white'], [Bike, 'Rider is close', '8:09 PM', 'bg-brand']].map(([I, t, at, c]) => { const Icon = I as typeof Bike; return <p key={t as string} className="flex items-center gap-2.5 font-semibold"><span className={cx('grid size-8 place-items-center rounded-full', c as string)}><Icon className="size-4" /></span><span className="flex-1">{t as string}</span><span className="font-normal text-mute">{at as string}</span></p> })}</div>
    </div>
  </Frame>
)
