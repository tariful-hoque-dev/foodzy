import { Link } from 'react-router-dom'
import { Bike, Clock, Leaf, Plus } from 'lucide-react'
import { dishById, restById, taka, type Dish, type Restaurant, type Tone } from '../data'
import { useStore } from '../lib/store'
import { flyToCart } from '../lib/fly'
import { cx, FavButton, Photo, Rating } from './ui'

const tones: Record<Tone, string> = { ink: 'bg-solid text-on-solid', brand: 'bg-brand text-coal', leaf: 'bg-leaf-deep text-white', chili: 'bg-chili text-white', sun: 'bg-sun text-coal' }

/** Restaurant monogram, so every place has its own small brand */
export const Mark = ({ r, className = 'size-14 text-xl' }: { r: Restaurant; className?: string }) => (
  <span aria-hidden="true" className={cx('num grid shrink-0 place-items-center rounded-ctl', tones[r.tone], className)}>{r.mark}</span>
)

export const AddButton = ({ dish, className }: { dish: Dish; className?: string }) => {
  const { add, lines } = useStore()
  const n = lines.filter((l) => l.dish === dish.id).reduce((s, l) => s + l.qty, 0)
  return (
    <button type="button" onClick={(e) => { flyToCart(e.currentTarget, dish.photo); add(dish.id) }} aria-label={`Add ${dish.name} to cart${n ? `, ${n} in cart` : ''}`}
      className={cx('relative z-10 grid size-11 shrink-0 place-items-center rounded-full transition active:scale-90', n ? 'bg-solid text-on-solid hover:bg-solid-hover' : 'bg-brand text-coal hover:bg-brand-hover', className)}>
      {n ? <span key={n} className="num bump">{n}</span> : <Plus className="size-5" strokeWidth={2.4} />}
    </button>
  )
}

export const Price = ({ dish, className = 'text-lg' }: { dish: Dish; className?: string }) => (
  <span className="flex flex-wrap items-baseline gap-x-2"><span className={cx('num', className)}>{taka(dish.price)}</span>{dish.was && <s className="text-sm text-mute">{taka(dish.was)}</s>}</span>
)

export function DishCard({ dish, sizes = '(min-width:1024px) 300px, 50vw' }: { dish: Dish; sizes?: string }) {
  return (
    <article className="zoom relative flex h-full flex-col rounded-card bg-card p-2 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-square overflow-hidden rounded-[18px] sm:aspect-[6/5]">
        <Photo id={dish.photo} alt="" sizes={sizes} className="size-full" />
        {dish.tag && <span className="absolute bottom-2 left-2 max-w-[calc(100%-16px)] truncate rounded-full bg-card px-3 py-1 text-[13px] font-semibold">{dish.tag}</span>}
        <FavButton id={dish.id} name={dish.name} className="absolute top-2 right-2 z-10" />
      </div>
      <div className="flex flex-1 flex-col px-2 pt-3 pb-2 sm:px-3">
        <div className="flex items-center justify-between gap-2 text-sm"><span className="truncate text-mute">{restById(dish.rest).name}</span><Rating value={dish.rating} className="shrink-0" /></div>
        <h3 className="mt-1 leading-snug font-bold sm:text-[17px]"><Link to={`/food/${dish.id}`} className="after:absolute after:inset-0 after:rounded-card">{dish.name}</Link></h3>
        <p className="mt-0.5 line-clamp-2 text-sm text-ink-soft max-sm:hidden">{dish.blurb}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3"><Price dish={dish} /><AddButton dish={dish} /></div>
      </div>
    </article>
  )
}

/** Wide card that leads a grid: photo on one side, copy on the other. */
export function DishFeature({ dish }: { dish: Dish }) {
  return (
    <article className="zoom relative col-span-full grid overflow-hidden rounded-[28px] bg-night text-white sm:grid-cols-[1.25fr_1fr]">
      <div className="relative aspect-[16/10] overflow-hidden sm:aspect-auto sm:min-h-[340px]"><Photo id={dish.photo} alt="" sizes="(min-width:640px) 55vw, 100vw" className="absolute inset-0 size-full" /></div>
      <div className="on-dark flex flex-col justify-center p-6 md:p-9">
        <p className="flex items-center gap-3 text-[15px] text-white/75"><Rating value={dish.rating} className="text-white" />{restById(dish.rest).name}</p>
        <h3 className="display mt-3 text-[28px] md:text-[36px]"><Link to={`/food/${dish.id}`} className="after:absolute after:inset-0">{dish.name}</Link></h3>
        <p className="mt-3 text-white/80">{dish.about}</p>
        <div className="mt-6 flex items-center justify-between gap-5"><Price dish={dish} className="text-[28px]" /><AddButton dish={dish} className="!size-13 !bg-brand !text-coal" /></div>
      </div>
    </article>
  )
}

export function DishRow({ dish }: { dish: Dish }) {
  return (
    <article className="zoom relative flex h-full gap-4 rounded-card bg-card p-2 shadow-card transition duration-300 hover:shadow-lift">
      <div className="flex min-w-0 flex-1 flex-col py-2 pl-2 sm:pl-3">
        <h3 className="leading-snug font-bold sm:text-[17px]"><Link to={`/food/${dish.id}`} className="after:absolute after:inset-0 after:rounded-card">{dish.name}</Link></h3>
        <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{dish.blurb}</p>
        <div className="mt-2 flex items-center gap-3 text-sm"><Rating value={dish.rating} />{dish.veg && <span className="flex items-center gap-1 font-medium text-leaf-ink"><Leaf className="size-3.5" />Veg</span>}</div>
        <div className="mt-auto pt-3"><Price dish={dish} /></div>
      </div>
      <div className="relative size-32 shrink-0 overflow-hidden rounded-[18px] sm:size-36"><Photo id={dish.photo} alt="" sizes="150px" className="size-full" /><AddButton dish={dish} className="!absolute right-2 bottom-2 shadow-card" /></div>
    </article>
  )
}

export const Facts = ({ r, light }: { r: Restaurant; light?: boolean }) => (
  <p className={cx('flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px]', light ? 'text-white/90' : 'text-ink-soft')}>
    <span className="inline-flex items-center gap-1.5"><Clock className="size-4" />{r.mins[0]}–{r.mins[1]} min</span>
    <span className={cx('inline-flex items-center gap-1.5', !r.fee && !light && 'font-semibold text-leaf-ink')}><Bike className="size-4" />{r.fee ? `${taka(r.fee)} delivery` : 'Free delivery'}</span>
  </p>
)

/** Discount label cut like a kitchen token */
export const Deal = ({ children, className }: { children: string; className?: string }) => (
  <span className={cx('token num inline-block bg-brand px-4 py-1.5 text-[15px] text-coal [--r:5px] !rounded-[10px]', className)}>{children}</span>
)

export function RestaurantCard({ r }: { r: Restaurant }) {
  return (
    <article className="zoom relative h-full overflow-hidden rounded-[28px] bg-card shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Photo id={r.cover} alt="" sizes="(min-width:1024px) 420px, (min-width:768px) 50vw, 88vw" className="absolute inset-0 size-full" />
        {r.deal && <Deal className="absolute top-4 left-4">{r.deal}</Deal>}
        <FavButton id={r.id} name={r.name} className="absolute top-3 right-3 z-10" />
      </div>
      <div className="relative px-5 pt-4 pb-5">
        <Mark r={r} className="absolute -top-9 left-5 size-16 text-[22px] ring-4 ring-card" />
        <div className="flex h-7 items-center justify-end"><Rating value={r.rating} count={r.reviews} /></div>
        <h3 className="display mt-2 truncate text-[22px]"><Link to={`/restaurants/${r.id}`} className="after:absolute after:inset-[-600px_0_0]">{r.name}</Link></h3>
        <p className="mt-1.5 truncate text-[15px] text-mute">{r.cuisines.join(', ')} in {r.area}</p>
        <div className="mt-4 border-t border-line pt-4"><Facts r={r} /></div>
      </div>
    </article>
  )
}

export const DishThumb = ({ id, className = 'size-16' }: { id: string; className?: string }) => <Photo id={dishById(id).photo} alt="" sizes="112px" className={cx('shrink-0 rounded-ctl', className)} />
