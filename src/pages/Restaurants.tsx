import { useSearchParams } from 'react-router-dom'
import { ArrowUpDown, Check, ChevronDown, Search } from 'lucide-react'
import { categories, plates, restaurants, type Restaurant } from '../data'
import { RestaurantCard } from '../components/cards'
import { DHAKA_AREAS, DHAKA_PLACES } from '../lib/dhaka'
import { Button, Chip, Cta, cx, Dropdown, Empty, menuItem, Plate, Segments } from '../components/ui'

const isLate = (r: Restaurant) => ['12 AM', '1 AM', '3 AM'].includes(r.closes)
const quick: { id: string; name: string; test: (r: Restaurant) => boolean }[] = [
  { id: 'offers', name: 'With offers', test: (r) => !!r.deal },
  { id: 'fast', name: 'Under 30 min', test: (r) => r.mins[1] <= 30 },
  { id: 'free', name: 'Free delivery', test: (r) => r.fee === 0 },
  { id: 'top', name: 'Rated 4.7 and up', test: (r) => r.rating >= 4.7 },
  { id: 'late', name: 'Open late', test: isLate },
]
const sorts = { near: 'Nearest first', rating: 'Highest rated', fast: 'Fastest delivery', fee: 'Lowest delivery fee' }
type Sort = keyof typeof sorts
const by: Record<Sort, (a: Restaurant, b: Restaurant) => number> = { near: (a, b) => a.km - b.km, rating: (a, b) => b.rating - a.rating, fast: (a, b) => a.mins[1] - b.mins[1], fee: (a, b) => a.fee - b.fee }

const DhakaStrip = () => (
  <section className="on-dark relative mt-14 overflow-hidden rounded-[32px] bg-night p-7 text-white md:mt-20 md:p-14">
    <div className="checker absolute -top-24 -right-24 size-[360px] rotate-12 opacity-25 [--a:var(--color-brand)] [--s:36px] max-md:hidden" aria-hidden="true" />
    <h2 className="display relative max-w-[16ch] text-[32px] md:text-[52px]">Looking for a place you already know?</h2>
    <p className="relative mt-4 max-w-[48ch] text-white/80 md:text-lg">The Dhaka map has {DHAKA_PLACES.toLocaleString('en-US')} real restaurants, cafes, sweet shops and tea stalls in {DHAKA_AREAS} areas.</p>
    <Cta to="/dhaka" className="relative mt-7">Open the Dhaka map</Cta>
  </section>
)

export default function Restaurants() {
  const [params, setParams] = useSearchParams()
  const set = (k: string, v: string | null) => setParams((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n }, { replace: true })
  const show = (params.get('show') ?? '').split(',').filter(Boolean)
  const cat = params.get('cat'), q = params.get('q') ?? '', sort = (params.get('sort') ?? 'near') as Sort
  const flip = (id: string) => set('show', (show.includes(id) ? show.filter((x) => x !== id) : [...show, id]).join(',') || null)
  const list = restaurants.filter((r) => (!cat || r.cats.includes(cat as never)) && quick.every((t) => !show.includes(t.id) || t.test(r)) && [r.name, r.area, ...r.cuisines].join(' ').toLowerCase().includes(q.toLowerCase())).sort(by[sort] ?? by.near)
  return (
    <div className="pb-28 md:pb-24">
      <section className="relative overflow-hidden bg-night text-white">
        <Plate eager shot={plates.noodles} size={460} className="!absolute -top-10 -right-24 w-[230px] md:-top-16 md:-right-10 md:w-[460px]" />
        <div className="on-dark wrap relative pt-8 pb-8 md:pt-20 md:pb-16"><Segments at="order" /><h1 className="display mt-6 max-w-[11ch] text-[34px] md:text-[68px]">{restaurants.length} restaurants near you</h1><p className="mt-3 max-w-[21ch] text-white/80 md:mt-5 md:max-w-[46ch] md:text-lg">All within five kilometres, so the food spends less time on the road than on the fire.</p>
          <div className="relative mt-6 max-w-[480px] md:mt-8"><Search className="absolute top-1/2 left-5 size-5 -translate-y-1/2 text-brand-deep" aria-hidden="true" /><input type="search" aria-label="Search restaurants" placeholder="Name, area or cuisine" value={q} onChange={(e) => set('q', e.target.value || null)} className="field !min-h-14 !rounded-full !border-transparent !pl-13 text-ink" /></div></div>
      </section>
      <div className="z-20 border-b border-line bg-paper md:sticky md:top-20">
        <div className="wrap max-md:!px-0"><div role="group" aria-label="Cuisine" className="scroll-x gap-2 pt-4 max-md:px-4 md:pt-5"><Chip on={!cat} onClick={() => set('cat', null)}>All cuisines</Chip>{categories.map((c) => <Chip key={c.id} on={cat === c.id} onClick={() => set('cat', c.id)}>{c.name}</Chip>)}</div>
          <div role="group" aria-label="Quick filters" className="scroll-x gap-x-6 py-2 max-md:px-4 md:py-3">{quick.map((t) => { const on = show.includes(t.id); return <button key={t.id} type="button" aria-pressed={on} onClick={() => flip(t.id)} className={cx('inline-flex min-h-11 items-center gap-2 text-[15px] font-medium transition', on ? 'text-ink' : 'text-ink-soft hover:text-ink')}><span aria-hidden="true" className={cx('grid size-5 place-items-center rounded-md border-2 transition', on ? 'border-brand bg-brand' : 'border-edge bg-card')}>{on && <Check className="size-3.5" strokeWidth={3.5} />}</span>{t.name}</button> })}</div></div>
      </div>
      <div className="wrap">
        <div className="flex items-center justify-between py-5 md:py-7"><p className="text-ink-soft" aria-live="polite"><span className="num text-lg text-ink">{list.length}</span> {list.length === 1 ? 'restaurant' : 'restaurants'}</p>
          <Dropdown label={`Sort by, ${sorts[sort]}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-line bg-card px-4 text-[15px] font-medium transition hover:border-ink" trigger={<><ArrowUpDown className="size-4" />{sorts[sort]}<ChevronDown className="size-4" /></>}>
            {(close) => (Object.keys(sorts) as Sort[]).map((s) => <button key={s} type="button" aria-pressed={s === sort} className={cx(menuItem, 'justify-between')} onClick={() => { set('sort', s === 'near' ? null : s); close() }}>{sorts[s]}{s === sort && <Check className="size-4 text-brand-deep" strokeWidth={3} />}</button>)}
          </Dropdown></div>
        {list.length ? <div key={`${cat}${show}${sort}`} className="page grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">{list.map((r) => <RestaurantCard key={r.id} r={r} />)}</div>
          : <Empty title="No restaurant fits all of that" text="Drop one filter and a few more doors will open."><Button kind="dark" onClick={() => setParams({}, { replace: true })}>Show all restaurants</Button></Empty>}
        <DhakaStrip />
      </div>
    </div>
  )
}
