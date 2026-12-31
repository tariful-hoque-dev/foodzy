import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight, Flame, Leaf, ShoppingBag, Users } from 'lucide-react'
import { categories, dishes, optionsFor, restById, taka, type Dish } from '../data'
import { useStore } from '../lib/store'
import { DishCard, Facts } from '../components/cards'
import { StickyBar } from '../components/shell'
import { btn, Button, cx, FavButton, IconButton, Photo, Rating, SectionHead, Stepper, Tick } from '../components/ui'

export default function Food() {
  const { id } = useParams()
  const dish = dishes.find((d) => d.id === id)
  return dish ? <Detail key={dish.id} dish={dish} /> : <Navigate to="/explore" replace />
}

function Detail({ dish }: { dish: Dish }) {
  const go = useNavigate()
  const { add, totals } = useStore()
  const groups = optionsFor[dish.cat]
  const r = restById(dish.rest)
  const [qty, setQty] = useState(1)
  const [picks, setPicks] = useState<Record<string, string[]>>(() => Object.fromEntries(groups.map((g) => [g.id, g.multi ? [] : [g.choices[g.id === 'spice' || g.id === 'ice' ? 1 : 0].name]])))
  const unit = useMemo(() => dish.price + groups.flatMap((g) => g.choices.filter((c) => picks[g.id].includes(c.name))).reduce((n, c) => n + c.add, 0), [picks, dish, groups])
  const toggle = (g: string, name: string, multi?: boolean) => setPicks((p) => ({ ...p, [g]: multi ? (p[g].includes(name) ? p[g].filter((x) => x !== name) : [...p[g], name]) : [name] }))
  const put = () => add(dish.id, qty, unit, groups.flatMap((g) => picks[g.id]))
  const pairs = [...dishes.filter((d) => d.rest !== dish.rest && ['drink', 'dessert', 'street'].includes(d.cat) && d.cat !== dish.cat)].sort((a, b) => b.sold - a.sold).slice(0, 4)

  return (
    <div className="pb-28 md:pb-0">
      <div className="wrap max-md:!px-0">
        <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 py-5 text-[15px] text-ink-soft md:flex"><Link to="/explore" className="hover:text-ink">Explore</Link><ChevronRight className="size-4" /><Link to={`/explore?cat=${dish.cat}`} className="hover:text-ink">{categories.find((c) => c.id === dish.cat)!.name}</Link><ChevronRight className="size-4" /><span className="font-medium text-ink">{dish.name}</span></nav>
        <div className="grid md:grid-cols-2 md:gap-10 lg:grid-cols-[1.12fr_1fr] lg:gap-14">
          <div className="md:sticky md:top-24 md:self-start">
            <div className="relative h-[46dvh] min-h-[320px] overflow-hidden md:h-[min(660px,calc(100dvh-180px))] md:rounded-[28px]">
              <Photo eager id={dish.photo} alt={dish.name} sizes="(min-width:768px) 52vw, 100vw" className="size-full" />
              <div className="absolute inset-x-3 top-[calc(12px+env(safe-area-inset-top))] flex justify-between md:hidden"><IconButton label="Back" onClick={() => go(-1)} className="shadow-card"><ArrowLeft className="size-5" /></IconButton>
                <div className="flex gap-2"><FavButton id={dish.id} name={dish.name} /><Link to="/cart" aria-label={`Cart, ${totals.count} items`} className="relative grid size-11 place-items-center rounded-full bg-ink text-white"><ShoppingBag className="size-5" /><span className="num absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-brand text-[13px] leading-none text-ink"><span className="translate-y-px">{totals.count}</span></span></Link></div></div>
              <FavButton id={dish.id} name={dish.name} className="absolute top-5 right-5 hidden md:grid" />
            </div>
          </div>

          <div className="relative rounded-t-[28px] bg-paper px-4 pt-7 max-md:-mt-8 md:px-0 md:pt-0 md:pb-16">
            {dish.tag && <p className="mb-2 font-semibold text-brand-deep">{dish.tag}</p>}
            <h1 className="display text-[40px] lg:text-[56px]">{dish.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-soft"><Rating value={dish.rating} count={dish.sold} /><span className="flex items-center gap-1"><Flame className="size-4" />{dish.kcal} kcal</span>{dish.veg ? <span className="flex items-center gap-1 font-semibold text-leaf-deep"><Leaf className="size-4" />Vegetarian</span> : <span className="flex items-center gap-1"><Users className="size-4" />{dish.price > 800 ? 'Serves 2' : 'Serves 1'}</span>}</div>
            <p className="mt-5 flex items-baseline gap-3"><span className="num text-[42px] leading-none">{taka(dish.price)}</span>{dish.was && <><s className="text-lg text-mute">{taka(dish.was)}</s><span className="font-semibold text-leaf-deep">Save {taka(dish.was - dish.price)}</span></>}</p>
            <p className="mt-5 text-[17px] text-ink-soft">{dish.about}</p>

            <h2 className="mt-8 mb-3 text-lg font-semibold">What goes in</h2>
            <ul className="flex flex-wrap gap-2">{dish.ingredients.map((i) => <li key={i} className="rounded-lg bg-cream px-3 py-1.5 text-[15px] font-medium">{i}</li>)}</ul>

            <div className="mt-8 space-y-8 border-t border-line pt-8">
              {groups.map((g) => (
                <fieldset key={g.id}><legend className="float-left mb-3 text-lg font-semibold">{g.title}</legend><span className="float-right text-[15px] text-mute">{g.hint}</span>
                  <div className={cx('clear-both', g.multi ? 'divide-y divide-line overflow-hidden rounded-card border-[1.5px] border-line bg-white' : 'grid gap-2', !g.multi && (g.choices.length === 3 ? 'grid-cols-3' : 'grid-cols-2'))}>
                    {g.choices.map((c) => { const on = picks[g.id].includes(c.name); return g.multi ? (
                      <button key={c.name} type="button" role="checkbox" aria-checked={on} onClick={() => toggle(g.id, c.name, true)} className={cx('flex min-h-14 w-full items-center gap-3 px-4 text-left transition', on ? 'bg-cream' : 'hover:bg-paper')}><Tick on={on} /><span className="flex-1 font-medium">{c.name}</span><span className="num text-lg text-ink-soft">{c.add ? `+${taka(c.add)}` : 'Free'}</span></button>
                    ) : (
                      <button key={c.name} type="button" role="radio" aria-checked={on} onClick={() => toggle(g.id, c.name)} className={cx('flex min-h-16 flex-col justify-center rounded-ctl border-2 px-3 py-2 text-left transition active:scale-[.98] sm:px-4', on ? 'border-brand bg-cream' : 'border-line bg-white hover:border-[#cfcac1]')}><span className="leading-tight font-semibold">{c.name}</span>{(g.id === 'size') && <span className="num mt-0.5 text-ink-soft">{taka(dish.price + c.add)}</span>}</button>
                    ) })}
                  </div>
                </fieldset>
              ))}
            </div>

            <div className="mt-8 hidden items-center gap-3 md:flex"><Stepper qty={qty} onChange={setQty} /><Button onClick={put} className="min-h-14 flex-1 justify-between text-[17px]"><span>Add to cart</span><span className="num translate-y-px text-xl">{taka(unit * qty)}</span></Button></div>

            <div className="relative mt-8 flex items-center gap-4 rounded-card bg-white p-3 shadow-card transition hover:shadow-lift"><Photo id={r.cover} alt="" sizes="96px" className="size-22 shrink-0 rounded-ctl" /><div className="min-w-0 flex-1"><p className="text-sm text-mute">Cooked by</p><h2 className="display truncate text-[24px]"><Link to={`/restaurants/${r.id}`} className="after:absolute after:inset-0">{r.name}</Link></h2><div className="mt-1.5"><Facts r={r} /></div></div><ChevronRight className="size-5 shrink-0 text-mute" /></div>
          </div>
        </div>
      </div>

      <section className="mt-12 bg-cream py-12 md:mt-6 md:py-20"><div className="wrap"><SectionHead title="Goes well next to it" /><div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{pairs.map((d) => <DishCard key={d.id} dish={d} />)}</div></div></section>
      <StickyBar><div className="flex items-center gap-3"><Stepper qty={qty} onChange={setQty} /><button type="button" onClick={put} className={btn('primary', 'min-h-[52px] flex-1 !justify-between !px-5')}><span>Add</span><span className="num translate-y-px text-xl">{taka(unit * qty)}</span></button></div></StickyBar>
    </div>
  )
}
