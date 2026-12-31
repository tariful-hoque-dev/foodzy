import { Link } from 'react-router-dom'
import { Bike, Clock, Leaf, Plus } from 'lucide-react'
import { dishById, dishes, restById, taka, type Dish, type Restaurant } from '../data'
import { useStore } from '../lib/store'
import { cx, FavButton, Photo, Rating } from './ui'

const AddButton = ({ dish, className }: { dish: Dish; className?: string }) => {
  const { add, lines } = useStore()
  const n = lines.filter((l) => l.dish === dish.id).reduce((s, l) => s + l.qty, 0)
  return (
    <button type="button" onClick={() => add(dish.id)} aria-label={`Add ${dish.name} to cart${n ? `, ${n} in cart` : ''}`}
      className={cx('relative z-10 grid size-11 shrink-0 place-items-center rounded-ctl transition active:scale-90', n ? 'bg-ink text-white' : 'bg-brand text-ink hover:bg-brand-hover', className)}>
      {n ? <span className="num translate-y-px text-lg">{n}</span> : <Plus className="size-5" strokeWidth={2.4} />}
    </button>
  )
}

const Price = ({ dish, className }: { dish: Dish; className?: string }) => (
  <span className="flex items-baseline gap-2"><span className={cx('num text-xl', className)}>{taka(dish.price)}</span>{dish.was && <s className="text-sm text-mute">{taka(dish.was)}</s>}</span>
)

export function DishCard({ dish, sizes = '(min-width:1024px) 310px, 50vw' }: { dish: Dish; sizes?: string }) {
  return (
    <article className="group zoom relative flex flex-col overflow-hidden rounded-card bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-square overflow-hidden sm:aspect-[5/4]">
        <Photo id={dish.photo} alt="" sizes={sizes} className="size-full" />
        {dish.tag && <span className="absolute top-3 left-3 max-w-[calc(100%-68px)] truncate rounded-lg bg-white px-2.5 py-1 text-[13px] font-semibold">{dish.tag}</span>}
        <FavButton id={dish.id} name={dish.name} className="absolute top-2 right-2 z-10" />
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="leading-snug font-semibold sm:text-[17px]"><Link to={`/food/${dish.id}`} className="after:absolute after:inset-0 after:rounded-card">{dish.name}</Link></h3>
        <p className="mt-0.5 truncate text-sm text-mute">{restById(dish.rest).name}</p>
        <div className="mt-2 flex items-center gap-3 text-sm"><Rating value={dish.rating} />{dish.veg && <span className="hidden items-center gap-1 font-medium text-leaf-deep sm:flex"><Leaf className="size-3.5" />Veg</span>}</div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3"><Price dish={dish} /><AddButton dish={dish} /></div>
      </div>
    </article>
  )
}

/** Wide card that leads a grid: photo on one side, copy on the other. */
export function DishFeature({ dish }: { dish: Dish }) {
  return (
    <article className="zoom relative col-span-full grid overflow-hidden rounded-[24px] bg-ink text-white sm:grid-cols-[1.25fr_1fr]">
      <div className="relative aspect-[16/10] overflow-hidden sm:aspect-auto sm:min-h-[320px]"><Photo id={dish.photo} alt="" sizes="(min-width:640px) 55vw, 100vw" className="absolute inset-0 size-full" /></div>
      <div className="on-dark flex flex-col justify-center p-6 md:p-9">
        <p className="text-[15px] text-white/75">Ordered {dish.sold.toLocaleString('en-US')} times this month</p>
        <h3 className="display mt-2 text-[34px] md:text-[42px]"><Link to={`/food/${dish.id}`} className="after:absolute after:inset-0">{dish.name}</Link></h3>
        <p className="mt-3 text-white/80">{dish.blurb}, from {restById(dish.rest).name}.</p>
        <div className="mt-6 flex items-center gap-5"><Price dish={dish} className="text-3xl" /><AddButton dish={dish} className="!bg-brand !text-ink" /></div>
      </div>
    </article>
  )
}

export function DishRow({ dish }: { dish: Dish }) {
  return (
    <article className="zoom relative flex gap-4 rounded-card bg-white p-3 shadow-card transition hover:shadow-lift sm:p-4">
      <div className="size-28 shrink-0 overflow-hidden rounded-ctl sm:size-32"><Photo id={dish.photo} alt="" sizes="128px" className="size-full" /></div>
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="leading-snug font-semibold sm:text-[17px]"><Link to={`/food/${dish.id}`} className="after:absolute after:inset-0 after:rounded-card">{dish.name}</Link></h3>
        <p className="mt-0.5 line-clamp-2 text-sm text-ink-soft">{dish.blurb}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2"><div><Price dish={dish} /><Rating value={dish.rating} /></div><AddButton dish={dish} /></div>
      </div>
    </article>
  )
}

export const Facts = ({ r, light }: { r: Restaurant; light?: boolean }) => (
  <p className={cx('flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px]', light ? 'text-white/90' : 'text-ink-soft')}>
    <span className="inline-flex items-center gap-1.5"><Clock className="size-4" />{r.mins[0]}–{r.mins[1]} min</span>
    <span className={cx('inline-flex items-center gap-1.5', !r.fee && !light && 'font-semibold text-leaf-deep')}><Bike className="size-4" />{r.fee ? `${taka(r.fee)} delivery` : 'Free delivery'}</span>
  </p>
)

/** Discount label cut like a kitchen token */
export const Deal = ({ children, className }: { children: string; className?: string }) => (
  <span className={cx('token num inline-block bg-brand px-4 py-1.5 text-[17px] text-ink [--r:5px] !rounded-[8px]', className)}><span className="inline-block translate-y-px">{children}</span></span>
)

export function RestaurantCard({ r, wide }: { r: Restaurant; wide?: boolean }) {
  const menu = dishes.filter((d) => d.rest === r.id).slice(0, 3)
  return (
    <article className={cx('group zoom relative overflow-hidden rounded-[24px] bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift', wide && 'md:col-span-2 md:grid md:grid-cols-[1.5fr_1fr]')}>
      <div className={cx('relative overflow-hidden', wide ? 'aspect-[16/9] md:aspect-auto md:min-h-[340px]' : 'aspect-[16/9]')}>
        <Photo id={r.cover} alt="" sizes={wide ? '(min-width:768px) 760px, 100vw' : '(min-width:1024px) 420px, 100vw'} className="absolute inset-0 size-full" />
        {r.deal && <Deal className="absolute top-4 left-4">{r.deal}</Deal>}
        <FavButton id={r.id} name={r.name} className="absolute top-3 right-3 z-10" />
      </div>
      <div className={cx('p-5', wide && 'md:flex md:flex-col md:justify-center md:p-8')}>
        <div className="flex items-start justify-between gap-3">
          <h3 className={cx('display text-[26px]', wide && 'md:text-[38px]')}><Link to={`/restaurants/${r.id}`} className="after:absolute after:inset-0">{r.name}</Link></h3>
          <Rating value={r.rating} />
        </div>
        <p className="mt-1 text-[15px] text-mute">{r.cuisines.join(', ')} in {r.area}</p>
        {wide && <p className="mt-4 hidden text-ink-soft md:block">{r.about}</p>}
        <div className={cx('mt-3', wide && 'md:mt-5')}><Facts r={r} /></div>
        <ul className="mt-4 flex items-center gap-2 border-t border-line pt-4" aria-label="On the menu">
          {menu.map((d) => <li key={d.id}><Photo id={d.photo} alt={d.name} sizes="48px" className="size-12 rounded-xl" /></li>)}
          <li className="ml-1 truncate text-sm text-mute">from <span className="num text-base text-ink">{taka(Math.min(...menu.map((d) => d.price)))}</span></li>
        </ul>
      </div>
    </article>
  )
}

export const DishThumb = ({ id, className = 'size-16' }: { id: string; className?: string }) => <Photo id={dishById(id).photo} alt="" sizes="96px" className={cx('shrink-0 rounded-ctl', className)} />
