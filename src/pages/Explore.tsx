import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowUpDown, Check, ChevronDown, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { categories, dishes, restById, shots, taka, type CategoryId } from '../data'
import { DishCard, DishFeature } from '../components/cards'
import { SearchBox } from '../components/shell'
import { Button, Chip, cx, Dropdown, menuItem, Photo, Sheet, Tick } from '../components/ui'

const sorts = { recommended: 'Recommended', popular: 'Most ordered', rating: 'Highest rated', low: 'Price, low to high', high: 'Price, high to low' }
type Sort = keyof typeof sorts
const MAX = 900

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const [sheet, setSheet] = useState(false)
  const cat = params.get('cat') as CategoryId | null
  const q = params.get('q') ?? ''
  const sort = (params.get('sort') ?? 'recommended') as Sort
  const max = Number(params.get('max')) || MAX
  const min = Number(params.get('rating')) || 0
  const veg = params.get('veg') === '1'
  const fast = params.get('fast') === '1'
  const set = (k: string, v: string | null) => setParams((p) => { const n = new URLSearchParams(p); v ? n.set(k, v) : n.delete(k); return n }, { replace: true, preventScrollReset: true })
  const active = categories.find((c) => c.id === cat)

  const list = useMemo(() => {
    const t = q.toLowerCase()
    const out = dishes.filter((d) => (!cat || d.cat === cat) && d.price <= max && d.rating >= min && (!veg || d.veg) && (!fast || restById(d.rest).mins[1] <= 30)
      && (!t || [d.name, d.blurb, restById(d.rest).name, categories.find((c) => c.id === d.cat)!.name, ...d.ingredients].join(' ').toLowerCase().includes(t)))
    const by: Record<Sort, (a: (typeof out)[0], b: (typeof out)[0]) => number> = { recommended: () => 0, popular: (a, b) => b.sold - a.sold, rating: (a, b) => b.rating - a.rating, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price }
    return [...out].sort(by[sort])
  }, [cat, q, sort, max, min, veg, fast])

  useEffect(() => { document.querySelector('[role=tab][aria-selected=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [cat])
  const plain = !q && max === MAX && !min && !veg && !fast
  const lead = plain && list.length > 3 ? [...list].sort((a, b) => b.sold - a.sold)[0] : null
  const rest = lead ? list.filter((d) => d !== lead) : list
  const nFilters = [max < MAX, min > 0, veg, fast].filter(Boolean).length
  const clear = () => setParams(cat ? { cat } : {}, { replace: true })

  const filters = (
    <div className="space-y-7">
      <div>
        <label className="flex items-baseline justify-between font-semibold">Price up to<span className="num text-2xl">{taka(max)}</span>
          <span className="sr-only">Maximum price</span></label>
        <input type="range" aria-label="Maximum price" min={80} max={MAX} step={10} value={max} style={{ '--fill': `${((max - 80) / (MAX - 80)) * 100}%` } as React.CSSProperties} onChange={(e) => set('max', +e.target.value >= MAX ? null : e.target.value)} />
      </div>
      <fieldset><legend className="mb-2 font-semibold">Rating</legend>
        <div className="grid grid-cols-4 gap-1.5">{[0, 4.5, 4.7, 4.9].map((r) => <Chip key={r} on={min === r} onClick={() => set('rating', r ? String(r) : null)} className="justify-center !px-0">{r ? `${r}+` : 'Any'}</Chip>)}</div>
      </fieldset>
      <fieldset><legend className="mb-1 font-semibold">Only show</legend>
        {([['veg', veg, 'Vegetarian'], ['fast', fast, 'Here within 30 min']] as const).map(([k, on, t]) => <button key={k} type="button" role="checkbox" aria-checked={on} onClick={() => set(k, on ? null : '1')} className="flex min-h-12 w-full items-center gap-3 text-left"><Tick on={on} />{t}</button>)}
      </fieldset>
    </div>
  )

  return (
    <>
      <section className="border-b border-line bg-cream">
        <div className="wrap pt-4 md:pt-12"><SearchBox className="mb-4 md:hidden" />
          <h1 className="display max-md:sr-only md:text-[60px]">{q ? `“${q}”` : active ? active.name : 'Everything on the stove'}</h1>
          <p className="mt-2 hidden text-lg text-ink-soft md:block">{active ? active.line : 'Pick a craving, or scroll until something calls your name.'}</p></div>
        <div className="wrap max-md:!px-0"><div role="tablist" aria-label="Food categories" className="scroll-x gap-1 max-md:px-3 md:mt-7 md:-ml-3">
          {[{ id: null, name: 'All food', photo: shots.brunch }, ...categories].map((c) => { const on = c.id === cat; return (
            <button key={c.name} role="tab" aria-selected={on} onClick={() => set('cat', c.id)} className="group relative flex w-[92px] flex-col items-center px-1 pb-4 text-center md:w-[112px]">
              <span className={cx('rounded-full border-[3px] p-[3px] transition', on ? 'border-brand' : 'border-transparent group-hover:border-brand/40')}><Photo id={c.photo} alt="" sizes="72px" className="size-[60px] rounded-full md:size-[72px]" /></span>
              <span className={cx('mt-1.5 text-sm leading-tight', on ? 'font-bold' : 'font-medium text-ink-soft')}>{c.name}</span>
              <span className={cx('absolute inset-x-3 bottom-0 h-1 rounded-t-full bg-brand transition', on ? 'scale-x-100' : 'scale-x-0')} />
            </button>) })}
        </div></div>
      </section>

      <div className="wrap grid gap-10 py-6 pb-28 md:py-10 md:pb-24 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="hidden lg:block"><div className="sticky top-28"><div className="mb-5 flex items-center justify-between"><h2 className="display text-[26px]">Filters</h2>{nFilters > 0 && <button type="button" onClick={clear} className="min-h-9 font-semibold text-brand-deep underline-offset-4 hover:underline">Clear</button>}</div>{filters}</div></aside>
        <div>
          <div className="mb-5 flex items-center gap-2 md:gap-3">
            <p className="mr-auto text-ink-soft" aria-live="polite"><span className="num text-xl text-ink">{list.length}</span> {list.length === 1 ? 'dish' : 'dishes'}</p>
            {q && <Chip onClick={() => set('q', null)} aria-label={`Clear search ${q}`} className="max-sm:!hidden">{q}<X className="size-4" /></Chip>}
            <Chip on={nFilters > 0} onClick={() => setSheet(true)} className="lg:!hidden"><SlidersHorizontal className="size-4" />Filters{nFilters > 0 && <span className="num translate-y-px">{nFilters}</span>}</Chip>
            <Dropdown label={`Sort by, ${sorts[sort]}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-line bg-white px-4 text-[15px] font-medium transition hover:border-ink" trigger={<><ArrowUpDown className="size-4" /><span className="max-sm:hidden">{sorts[sort]}</span><span className="sm:hidden">Sort</span><ChevronDown className="size-4" /></>}>
              {(close) => (Object.keys(sorts) as Sort[]).map((s) => <button key={s} type="button" aria-pressed={s === sort} className={cx(menuItem, 'justify-between')} onClick={() => { set('sort', s === 'recommended' ? null : s); close() }}>{sorts[s]}{s === sort && <Check className="size-4 text-brand-deep" strokeWidth={3} />}</button>)}
            </Dropdown>
          </div>
          {list.length ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">{lead && <DishFeature dish={lead} />}{rest.map((d) => <DishCard key={d.id} dish={d} />)}</div>
          ) : (
            <div className="grid justify-items-center rounded-[24px] bg-cream px-6 py-20 text-center"><SearchX className="size-10 text-brand" /><h2 className="display mt-4 text-[32px]">Nothing in the pot</h2><p className="mt-2 max-w-[36ch] text-ink-soft">No dish matches that yet. Loosen a filter or try another word.</p><Button kind="dark" className="mt-6" onClick={() => setParams({}, { replace: true })}>Show all food</Button></div>
          )}
        </div>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="Filters" foot={<div className="flex gap-3"><Button kind="line" onClick={clear}>Clear</Button><Button className="flex-1" onClick={() => setSheet(false)}>Show {list.length} {list.length === 1 ? 'dish' : 'dishes'}</Button></div>}>{filters}</Sheet>
    </>
  )
}
