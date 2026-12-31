import { useMemo, useState, type MouseEvent } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight, Flame, Leaf, ShoppingBag, Users } from 'lucide-react'
import { categories, dishes, optionsFor, restById, taka, usualPicks, type Dish, type Restaurant } from '../data'
import { useBack } from '../lib/nav'
import { flyToCart } from '../lib/fly'
import { useStore } from '../lib/store'
import { DishCard, Facts, Mark } from '../components/cards'
import { StickyBar } from '../components/shell'
import { arrows, btn, Button, cx, FavButton, IconButton, Photo, Rating, SectionHead, Stepper, Tick } from '../components/ui'

export default function Food() {
  const { id } = useParams()
  const dish = dishes.find((d) => d.id === id)
  return dish ? <Detail key={dish.id} dish={dish} /> : <Navigate to="/explore" replace />
}

function Detail({ dish }: { dish: Dish }) {
  const back = useBack('/explore')
  const { add, totals } = useStore()
  const groups = optionsFor[dish.cat]
  const r = restById(dish.rest)
  const [qty, setQty] = useState(1)
  const [picks, setPicks] = useState<Record<string, string[]>>(() => Object.fromEntries(groups.map((g) => [g.id, g.choices.map((c) => c.name).filter((n) => !g.multi && usualPicks(dish).includes(n))])))
  const unit = useMemo(() => dish.price + groups.flatMap((g) => g.choices.filter((c) => picks[g.id].includes(c.name))).reduce((n, c) => n + c.add, 0), [picks, dish, groups])
  const toggle = (g: string, name: string, multi?: boolean) => setPicks((p) => ({ ...p, [g]: multi ? (p[g].includes(name) ? p[g].filter((x) => x !== name) : [...p[g], name]) : [name] }))
  const put = (e: MouseEvent) => { flyToCart(e.currentTarget as Element, dish.photo); add(dish.id, qty, unit, groups.flatMap((g) => g.choices.map((c) => c.name).filter((n) => picks[g.id].includes(n)))) }
  const more = dishes.filter((d) => d.rest === dish.rest && d.id !== dish.id)
  const pairs = [...more, ...dishes.filter((d) => d.rest !== dish.rest && ['drink', 'dessert'].includes(d.cat) && d.cat !== dish.cat).sort((a, b) => b.sold - a.sold)].slice(0, 4)

  return (
    <div className="pb-28 md:pb-0">
      <div className="wrap max-md:!px-0">
        <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 py-6 text-[15px] text-ink-soft md:flex"><Link to="/explore" className="hover:text-ink">Explore</Link><ChevronRight className="size-4" /><Link to={`/explore?cat=${dish.cat}`} className="hover:text-ink">{categories.find((c) => c.id === dish.cat)!.name}</Link><ChevronRight className="size-4" /><span className="font-semibold text-ink">{dish.name}</span></nav>
        <div className="grid md:grid-cols-2 md:gap-10 lg:grid-cols-[1.12fr_1fr] lg:gap-16">
          <div className="md:sticky md:top-26 md:self-start">
            <div className="relative h-[44dvh] min-h-[310px] overflow-hidden md:h-[min(620px,calc(100dvh-300px))] md:min-h-[420px] md:rounded-[32px]">
              <Photo eager id={dish.photo} alt={dish.name} sizes="(min-width:768px) 52vw, 100vw" className="size-full" />
              <div className="absolute inset-x-3 top-[calc(12px+env(safe-area-inset-top))] flex justify-between md:hidden"><IconButton label="Back" onClick={back} className="shadow-card"><ArrowLeft className="size-5" /></IconButton>
                <div className="flex gap-2"><FavButton id={dish.id} name={dish.name} /><Link to="/cart" data-cart aria-label={`Cart, ${totals.count} items`} className="relative grid size-11 place-items-center rounded-full bg-solid text-on-solid"><ShoppingBag className="size-5" /><span key={totals.count} className="num bump absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-brand text-xs text-coal">{totals.count}</span></Link></div></div>
              {dish.tag && <p className="absolute bottom-11 left-4 rounded-full bg-card px-4 py-1.5 text-[15px] font-bold md:bottom-5 md:left-5">{dish.tag}</p>}
              <FavButton id={dish.id} name={dish.name} className="absolute top-5 right-5 hidden !size-13 md:grid" />
            </div>
            <div className="relative mt-5 hidden items-center gap-4 rounded-card bg-card p-3 pr-5 shadow-card transition hover:shadow-lift md:flex"><Cook r={r} /></div>
          </div>

          <div className="relative rounded-t-[32px] bg-paper px-4 pt-7 max-md:-mt-8 md:px-0 md:pt-0 md:pb-20">
            <h1 className="display text-[33px] lg:text-[48px]">{dish.name}</h1>
            <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] text-ink-soft"><Rating value={dish.rating} count={dish.sold} /><span className="flex items-center gap-1.5"><Flame className="size-4" />{dish.kcal} kcal</span>{dish.veg ? <span className="flex items-center gap-1.5 font-semibold text-leaf-ink"><Leaf className="size-4" />Vegetarian</span> : <span className="flex items-center gap-1.5"><Users className="size-4" />{dish.price > 800 ? 'Serves 2' : 'Serves 1'}</span>}</div>
            <p className="mt-5 flex items-baseline gap-3"><span className="num text-[36px] leading-none">{taka(dish.price)}</span>{dish.was && <><s className="text-lg text-mute">{taka(dish.was)}</s><span className="rounded-full bg-leaf-soft px-3 py-1 text-sm font-bold text-leaf-ink">Save {taka(dish.was - dish.price)}</span></>}</p>
            <p className="mt-5 text-ink-soft md:text-[17px]">{dish.about}</p>

            <h2 className="mt-8 mb-3 text-lg font-bold">What goes in</h2>
            <ul className="flex flex-wrap gap-2">{dish.ingredients.map((i) => <li key={i} className="rounded-full border-[1.5px] border-line bg-card px-4 py-1.5 text-[15px] font-medium">{i}</li>)}</ul>

            <div className="mt-8 space-y-8 border-t border-line pt-8">
              {groups.map((g) => (
                <fieldset key={g.id}><legend className="float-left mb-3 text-lg font-bold">{g.title}</legend><span className="float-right text-[15px] text-mute">{g.hint}</span>
                  <div role={g.multi ? undefined : 'radiogroup'} onKeyDown={g.multi ? undefined : arrows} aria-label={g.multi ? undefined : g.title} className={cx('clear-both', g.multi ? 'divide-y divide-line overflow-hidden rounded-card border-[1.5px] border-line bg-card' : 'grid gap-2', !g.multi && (g.choices.length === 3 ? 'grid-cols-3' : 'grid-cols-2'))}>
                    {g.choices.map((c) => { const on = picks[g.id].includes(c.name); return g.multi ? (
                      <button key={c.name} type="button" role="checkbox" aria-checked={on} onClick={() => toggle(g.id, c.name, true)} className={cx('flex min-h-14 w-full items-center gap-3 px-4 text-left transition', on ? 'bg-cream' : 'hover:bg-paper')}><Tick on={on} /><span className="flex-1 font-medium">{c.name}</span><span className="num text-ink-soft">{c.add ? `+${taka(c.add)}` : 'Free'}</span></button>
                    ) : (
                      <button key={c.name} type="button" role="radio" tabIndex={on ? 0 : -1} aria-checked={on} onClick={() => toggle(g.id, c.name)} className={cx('flex min-h-16 flex-col justify-center rounded-ctl border-2 px-3 py-2 text-left transition active:scale-[.98] sm:px-4', on ? 'border-brand bg-cream' : 'border-line bg-card hover:border-edge')}><span className="leading-tight font-semibold">{c.name}</span>{(g.id === 'size') && <span className="num mt-0.5 text-[15px] text-ink-soft">{taka(dish.price + c.add)}</span>}</button>
                    ) })}
                  </div>
                </fieldset>
              ))}
            </div>

            <div className="mt-8 hidden items-center gap-3 md:flex"><Stepper qty={qty} onChange={setQty} /><Button onClick={put} className="min-h-14 flex-1 !justify-between text-[17px]"><span>Add to cart</span><span className="num text-lg">{taka(unit * qty)}</span></Button></div>
            <div className="relative mt-8 flex items-center gap-4 rounded-card bg-card p-3 pr-4 shadow-card md:hidden"><Cook r={r} /></div>
          </div>
        </div>
      </div>

      <section className="mt-12 bg-cream py-12 md:mt-6 md:py-20"><div className="wrap"><SectionHead title="Goes well next to it" /><div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{pairs.map((d) => <DishCard key={d.id} dish={d} />)}</div></div></section>
      <StickyBar><div className="flex items-center gap-3"><Stepper qty={qty} onChange={setQty} /><button type="button" onClick={put} className={btn('primary', 'min-h-[54px] flex-1 !justify-between !px-5')}><span>Add</span><span className="num text-lg">{taka(unit * qty)}</span></button></div></StickyBar>
    </div>
  )
}

const Cook = ({ r }: { r: Restaurant }) => <><Mark r={r} className="size-16 text-[22px]" /><div className="min-w-0 flex-1"><h2 className="text-lg leading-snug font-bold"><Link to={`/restaurants/${r.id}`} className="after:absolute after:inset-0 after:rounded-card">{r.name}</Link></h2><Facts r={r} /></div><ChevronRight className="size-5 shrink-0 text-mute" /></>
