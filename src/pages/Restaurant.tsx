import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Moon } from 'lucide-react'
import { dishes, restaurants } from '../data'
import { Deal, DishRow, Facts } from '../components/cards'
import { FavButton, IconButton, Photo, Rating } from '../components/ui'

export default function Restaurant() {
  const { id } = useParams()
  const go = useNavigate()
  const r = restaurants.find((x) => x.id === id)
  if (!r) return <Navigate to="/restaurants" replace />
  const menu = dishes.filter((d) => d.rest === r.id)
  const near = restaurants.filter((x) => x.id !== r.id && x.cats.some((c) => !r.cats.includes(c))).slice(0, 4)
  return (
    <div className="pb-28 md:pb-24">
      <div className="relative h-[280px] overflow-hidden md:h-[400px]">
        <Photo eager id={r.cover} alt={`Food from ${r.name}`} sizes="100vw" className="size-full" />
        <div className="absolute inset-x-3 top-3 flex justify-between md:hidden"><IconButton label="Back" onClick={() => go(-1)} className="shadow-card"><ArrowLeft className="size-5" /></IconButton><FavButton id={r.id} name={r.name} /></div>
      </div>
      <div className="wrap">
        <div className="relative -mt-10 grid gap-6 rounded-[24px] bg-white p-5 shadow-card md:-mt-24 md:grid-cols-[1fr_auto] md:p-9">
          <div><div className="flex flex-wrap items-center gap-3">{r.deal && <Deal>{r.deal}</Deal>}<Rating value={r.rating} count={r.reviews} /></div>
            <h1 className="display mt-3 text-[40px] md:text-[60px]">{r.name}</h1><p className="mt-3 max-w-[56ch] text-ink-soft md:text-lg">{r.about}</p></div>
          <div className="flex flex-col gap-2 text-[15px] text-ink-soft md:items-start md:justify-end md:border-l md:border-line md:pl-9"><Facts r={r} /><p className="flex items-center gap-1.5"><MapPin className="size-4" />{r.area}, {r.km} km away</p><p className="flex items-center gap-1.5"><Moon className="size-4" />Open until {r.closes}</p>
            <div className="mt-2 hidden md:block"><FavButton id={r.id} name={r.name} className="border border-line !shadow-none" /></div></div>
        </div>
        <h2 className="display mt-10 mb-5 text-[32px] md:mt-14 md:text-[40px]">On the menu today</h2>
        <div className="grid gap-3 md:grid-cols-2 md:gap-5">{menu.map((d, i) => <div key={d.id} className={i === menu.length - 1 && i % 2 === 0 ? 'md:col-span-2' : ''}><DishRow dish={d} /></div>)}</div>
        <h2 className="display mt-14 mb-5 text-[28px] md:text-[34px]">Also cooking nearby</h2>
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">{near.map((x) => <li key={x.id} className="zoom relative"><div className="aspect-[4/3] overflow-hidden rounded-card"><Photo id={x.cover} alt="" sizes="(min-width:1024px) 300px, 50vw" className="size-full" /></div><h3 className="mt-3 text-[17px] font-semibold"><Link to={`/restaurants/${x.id}`} className="after:absolute after:inset-0">{x.name}</Link></h3><p className="text-sm text-mute">{x.cuisines.join(', ')}</p></li>)}</ul>
      </div>
    </div>
  )
}
