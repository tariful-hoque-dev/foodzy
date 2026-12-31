import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowUpDown, Check, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { categories, dishes, restById, shots, taka, type CategoryId, type Dish } from '../data'
import { DishCard, DishFeature } from '../components/cards'
import { Button, Chip, cx, Dropdown, Empty, menuItem, Photo, Sheet, Tick } from '../components/ui'

const sorts = { recommended: 'Recommended', popular: 'Most ordered', rating: 'Highest rated', low: 'Price, low to high', high: 'Price, high to low' }
type Sort = keyof typeof sorts
const by: Record<Sort, (a: Dish, b: Dish) => number> = { recommended: () => 0, popular: (a, b) => b.sold - a.sold, rating: (a, b) => b.rating - a.rating, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price }
const MAX = 1500

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const [sheet, setSheet] = useState(false)
  const cat = params.get('cat') as CategoryId | null
  const q = params.get('q') ?? ''
  const sort = (params.get('sort') ?? 'recommended') as Sort
  const max = Number(params.get('max')) || MAX
  const min = Number(params.get('rating')) || 0
  const veg = params.get('veg') === '1', fast = params.get('fast') === '1', deal = params.get('deal') === '1'
  const set = (k: string, v: string | null) => setParams((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n }, { replace: true, preventScrollReset: true })
  const active = categories.find((c) => c.id === cat)

  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return dishes.filter((d) => (!cat || d.cat === cat) && d.price <= max && d.rating >= min && (!veg || d.veg) && (!deal || d.was) && (!fast || restById(d.rest).mins[1] <= 30)
      && (!t || [d.name, d.blurb, restById(d.rest).name, categories.find((c) => c.id === d.cat)!.name, ...d.ingredients].join(' ').toLowerCase().includes(t))).sort(by[sort] ?? by.recommended)
  }, [cat, q, sort, max, min, veg, fast, deal])

  useEffect(() => { document.querySelector('[role=tab][aria-selected=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [cat])
  const chips = [q && { k: 'q', t: `“${q}”` }, max < MAX && { k: 'max', t: `Up to ${taka(max)}` }, min > 0 && { k: 'rating', t: `${min}+ stars` }, veg && { k: 'veg', t: 'Vegetarian' }, fast && { k: 'fast', t: 'Within 30 min' }, deal && { k: 'deal', t: 'On offer' }].filter(Boolean) as { k: string; t: string }[]
  const nFilters = chips.filter((c) => c.k !== 'q').length
  const lead = !chips.length && sort === 'recommended' && list.length > 3 ? [...list].sort(by.popular)[0] : null
  const rest = lead ? list.filter((d) => d !== lead) : list
  const clear = () => setParams(cat ? { cat } : {}, { replace: true })

  const filters = (
    <div className="space-y-7">
      <div>
        <p className="flex items-baseline justify-between font-bold">Price up to<span className="num text-xl">{taka(max)}</span></p>
        <input type="range" aria-label="Maximum price" min={80} max={MAX} step={10} value={max} style={{ '--fill': `${((max - 80) / (MAX - 80)) * 100}%` } as CSSProperties} onChange={(e) => set('max', +e.target.value >= MAX ? null : e.target.value)} />
      </div>
      <fieldset><legend className="mb-2.5 font-bold">Rating</legend>
        <div className="grid grid-cols-4 gap-1.5">{[0, 4.5, 4.7, 4.9].map((r) => <Chip key={r} on={min === r} onClick={() => set('rating', r ? String(r) : null)} className="justify-center !px-0">{r ? `${r}+` : 'Any'}</Chip>)}</div>
      </fieldset>
      <fieldset><legend className="mb-1 font-bold">Only show</legend>
        {([['veg', veg, 'Vegetarian'], ['fast', fast, 'Here within 30 min'], ['deal', deal, 'On offer']] as const).map(([k, on, t]) => <button key={k} type="button" role="checkbox" aria-checked={on} onClick={() => set(k, on ? null : '1')} className="flex min-h-12 w-full items-center gap-3 text-left"><Tick on={on} />{t}</button>)}
      </fieldset>
    </div>
  )

  return (
    <>
      <section className="border-b border-line bg-cream">
        <div className="wrap items-end justify-between gap-10 pt-4 md:flex md:pt-14">
          <div><h1 className="display max-md:sr-only md:text-[48px] lg:text-[60px]">{active ? active.name : 'Explore food'}</h1>
            <p className="mt-3 hidden text-lg text-ink-soft md:block">{active ? active.line : 'Pick a craving, or scroll until something calls your name.'}</p></div>
          <div className="relative w-full md:max-w-[380px]"><Search className="absolute top-1/2 left-5 size-5 -translate-y-1/2 text-brand-deep" aria-hidden="true" />
            <input type="search" aria-label="Search dishes, ingredients or restaurants" placeholder="Dish, ingredient or restaurant" value={q} onChange={(e) => set('q', e.target.value || null)} className="field !min-h-14 !rounded-full !pr-12 !pl-13" />
            {q && <button type="button" aria-label="Clear search" onClick={() => set('q', null)} className="absolute top-1.5 right-1.5 grid size-11 place-items-center rounded-full hover:bg-cream"><X className="size-5" /></button>}</div>
        </div>
        <div className="wrap max-md:!px-0"><div role="tablist" aria-label="Food categories" className="scroll-x mt-5 gap-1 max-md:px-3 md:mt-9 md:-ml-3">
          {[{ id: null, name: 'All food', photo: shots.brunch, focus: '50%' }, ...categories].map((c) => { const on = c.id === cat; return (
            <button key={c.name} type="button" role="tab" aria-selected={on} onClick={() => set('cat', c.id)} className="group relative flex w-[88px] flex-col items-center px-1 pb-4 text-center md:w-[108px]">
              <span className={cx('rounded-full border-[3px] p-[3px] transition', on ? 'border-brand' : 'border-transparent group-hover:border-brand/40')}><Photo id={c.photo} alt="" sizes="76px" style={{ objectPosition: c.focus }} className="size-[58px] rounded-full md:size-[72px]" /></span>
              <span className={cx('mt-1.5 text-sm leading-tight', on ? 'font-bold' : 'font-medium text-ink-soft')}>{c.name}</span>
              <span className={cx('absolute inset-x-4 bottom-0 h-1 rounded-t-full bg-brand transition', on ? 'scale-x-100' : 'scale-x-0')} />
            </button>) })}
        </div></div>
      </section>

      <div className="wrap grid gap-10 py-6 pb-28 md:py-10 md:pb-24 lg:grid-cols-[272px_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Filters"><div className="sticky top-28 rounded-[28px] bg-card p-6 shadow-card"><div className="mb-5 flex min-h-9 items-center justify-between"><h2 className="display text-[22px]">Filters</h2>{nFilters > 0 && <button type="button" onClick={clear} className="min-h-9 font-semibold text-brand-deep underline-offset-4 hover:underline">Clear</button>}</div>{filters}</div></aside>
        <div>
          <div className="mb-5 flex items-center gap-2 md:gap-3">
            <p className="mr-auto text-ink-soft" aria-live="polite"><span className="num text-lg text-ink">{list.length}</span> {list.length === 1 ? 'dish' : 'dishes'}</p>
            <Chip on={nFilters > 0} onClick={() => setSheet(true)} className="lg:!hidden"><SlidersHorizontal className="size-4" />Filters{nFilters > 0 && <span className="num">{nFilters}</span>}</Chip>
            <Dropdown label={`Sort by, ${sorts[sort]}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-line bg-card px-4 text-[15px] font-medium transition hover:border-ink" trigger={<><ArrowUpDown className="size-4" /><span className="max-sm:hidden">{sorts[sort]}</span><span className="sm:hidden">Sort</span><ChevronDown className="size-4" /></>}>
              {(close) => (Object.keys(sorts) as Sort[]).map((s) => <button key={s} type="button" aria-pressed={s === sort} className={cx(menuItem, 'justify-between')} onClick={() => { set('sort', s === 'recommended' ? null : s); close() }}>{sorts[s]}{s === sort && <Check className="size-4 text-brand-deep" strokeWidth={3} />}</button>)}
            </Dropdown>
          </div>
          {chips.length > 0 && <div className="mb-5 flex flex-wrap gap-2">{chips.map((c) => <button key={c.k} type="button" onClick={() => set(c.k, null)} aria-label={`Remove filter ${c.t}`} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-brand-soft px-4 text-[15px] font-semibold transition hover:bg-brand-soft-hover">{c.t}<X className="size-4" /></button>)}</div>}
          {list.length ? (
            <div key={`${cat}${sort}`} className="page grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">{lead && <DishFeature dish={lead} />}{rest.map((d) => <DishCard key={d.id} dish={d} />)}</div>
          ) : (
            <Empty title="Nothing on this plate" text="No dish matches that yet. Loosen a filter or try another word."><Button kind="dark" onClick={() => setParams({}, { replace: true })}>Show all food</Button></Empty>
          )}
        </div>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="Filters" foot={<div className="flex gap-3"><Button kind="line" onClick={clear}>Clear</Button><Button className="flex-1" onClick={() => setSheet(false)}>Show {list.length} {list.length === 1 ? 'dish' : 'dishes'}</Button></div>}>{filters}</Sheet>
    </>
  )
}
