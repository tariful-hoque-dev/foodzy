import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, Bike, Clock, MapPin, Search } from 'lucide-react'
import { categories, dishes, restaurants, taka, type Restaurant as Rest } from '../data'
import { useBack } from '../lib/nav'
import { useStore } from '../lib/store'
import { Deal, DishCard, DishRow, Mark, RestaurantCard } from '../components/cards'
import { cx, FavButton, IconButton, Photo, Rating, SectionHead } from '../components/ui'

export default function Restaurant() {
  const { id } = useParams()
  const r = restaurants.find((x) => x.id === id)
  return r ? <Page key={r.id} r={r} /> : <Navigate to="/restaurants" replace />
}

function Page({ r }: { r: Rest }) {
  const back = useBack('/restaurants')
  const { setPanel } = useStore()
  const menu = dishes.filter((d) => d.rest === r.id)
  const top = [...menu].sort((a, b) => b.sold - a.sold).slice(0, 3)
  const groups = categories.map((c) => ({ ...c, items: menu.filter((d) => d.cat === c.id) })).filter((g) => g.items.length)
  const tabs = [{ id: 'top', name: 'Most ordered' }, ...groups.map((g) => ({ id: g.id as string, name: g.name })), { id: 'info', name: 'Information' }]
  const [on, setOn] = useState('top')
  useEffect(() => {
    const f = () => { let cur = 'top'; for (const s of document.querySelectorAll<HTMLElement>('[data-menu]')) if (s.getBoundingClientRect().top < 220) cur = s.dataset.menu!; setOn(cur) }
    window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f)
  }, [])
  const near = restaurants.filter((x) => x.id !== r.id).sort((a, b) => Math.abs(a.km - r.km) - Math.abs(b.km - r.km)).slice(0, 3)
  const facts = [[Clock, `${r.mins[0]}–${r.mins[1]} min`, 'Delivery time'], [Bike, r.fee ? taka(r.fee) : 'Free', 'Delivery fee'], [MapPin, `${r.km} km`, `From you, in ${r.area}`]] as const
  return (
    <div className="pb-28 md:pb-24">
      <div className="relative h-[260px] overflow-hidden md:h-[440px]">
        <Photo eager id={r.cover} alt={`Food from ${r.name}`} sizes="100vw" className="size-full" />
        <div className="absolute inset-0 hidden bg-linear-to-t from-night/60 to-transparent to-50% md:block" />
        <div className="absolute inset-x-3 top-[calc(12px+env(safe-area-inset-top))] flex gap-2 md:hidden"><IconButton label="Back" onClick={back} className="mr-auto shadow-card"><ArrowLeft className="size-5" /></IconButton><IconButton label="Search" onClick={() => setPanel('search')} className="shadow-card"><Search className="size-5" /></IconButton><FavButton id={r.id} name={r.name} /></div>
      </div>
      <div className="wrap">
        <div className="relative -mt-10 rounded-[32px] bg-card p-5 shadow-card md:-mt-32 md:p-9">
          <div className="gap-7 md:flex md:items-center">
            <Mark r={r} className="size-20 text-[28px] max-md:-mt-14 max-md:ring-4 max-md:ring-card md:size-28 md:!rounded-[24px] md:text-[42px]" />
            <div className="min-w-0 flex-1 max-md:mt-4"><div className="flex flex-wrap items-center gap-x-4 gap-y-2"><h1 className="display text-[32px] md:text-[48px]">{r.name}</h1>{r.deal && <Deal>{r.deal}</Deal>}</div>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 text-ink-soft"><Rating value={r.rating} count={r.reviews} />{r.cuisines.join(', ')}</p><p className="mt-3 max-w-[60ch] text-ink-soft">{r.about}</p></div>
            <FavButton id={r.id} name={r.name} className="hidden !size-13 self-start border-[1.5px] border-line !shadow-none md:grid" />
          </div>
          <dl className="mt-6 grid grid-cols-3 divide-x divide-line border-t border-line pt-5 md:mt-8 md:pt-7">{facts.map(([I, v, k]) => <div key={k} className="flex flex-col-reverse px-3 first:pl-0 last:pr-0 md:flex-row-reverse md:items-center md:justify-end md:gap-4 md:px-8"><dt className="text-[13px] leading-snug text-mute md:text-[15px]"><span className="num mb-0.5 hidden text-xl leading-tight text-ink md:block">{v}</span>{k}</dt><dd className="num text-[17px] md:hidden">{v}</dd><I aria-hidden="true" className="hidden size-7 text-brand md:block" strokeWidth={1.8} /></div>)}</dl>
        </div>
      </div>

      <nav aria-label="Menu sections" className="sticky top-0 z-30 mt-6 bg-paper md:top-20 md:mt-8"><div className="wrap max-md:!px-0"><ul className="scroll-x gap-6 border-b border-line max-md:px-4 md:gap-9">
        {tabs.map((t) => <li key={t.id}><a href={`#m-${t.id}`} aria-current={on === t.id ? 'true' : undefined} onClick={(e) => { e.preventDefault(); const el = document.getElementById(`m-${t.id}`)!; window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 150 }) }} className={cx('grid min-h-14 place-items-center border-b-[3px] font-semibold transition', on === t.id ? 'border-brand' : 'border-transparent text-ink-soft hover:text-ink')}>{t.name}</a></li>)}
      </ul></div></nav>

      <div className="wrap">
        <section id="m-top" data-menu="top" className="pt-8 md:pt-12"><h2 className="display mb-5 text-[24px] md:mb-7 md:text-[36px]">Most ordered</h2>
          <div className="scroll-x -mx-4 gap-3 px-4 pb-4 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0">{top.map((d) => <div key={d.id} className="w-[230px] md:w-auto"><DishCard dish={d} sizes="(min-width:768px) 420px, 230px" /></div>)}</div></section>
        {groups.map((g) => <section key={g.id} id={`m-${g.id}`} data-menu={g.id} className="pt-10 md:pt-16"><h2 className="display text-[24px] md:text-[36px]">{g.name}</h2><p className="mt-1.5 mb-5 text-ink-soft md:mb-7">{g.line}</p>
          <div className="grid gap-3 md:grid-cols-2 md:gap-5">{g.items.map((d) => <div key={d.id} className="md:last:odd:col-span-2"><DishRow dish={d} /></div>)}</div></section>)}
        <section id="m-info" data-menu="info" className="mt-12 grid gap-8 rounded-[32px] bg-cream p-6 md:mt-20 md:grid-cols-[1fr_1.3fr] md:p-12"><h2 className="display text-[24px] md:text-[36px]">Good to know</h2>
          <dl className="divide-y divide-ink/12">{[['Open', `${r.opens} to ${r.closes}, every day`], ['Where', `${r.area}, Dhaka`], ['Cooks', r.cuisines.join(', ')], ['Delivery', `${r.fee ? taka(r.fee) : 'Free'}, usually ${r.mins[0]} to ${r.mins[1]} minutes`]].map(([k, v]) => <div key={k} className="flex gap-6 py-4 first:pt-0"><dt className="w-20 shrink-0 text-ink-soft">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl></section>
        <section className="pt-14 md:pt-24"><SectionHead title="Also nearby" to="/restaurants" link="All restaurants" /><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">{near.map((x, i) => <div key={x.id} className={cx(i === 2 && 'md:max-lg:hidden')}><RestaurantCard r={x} /></div>)}</div></section>
      </div>
    </div>
  )
}
