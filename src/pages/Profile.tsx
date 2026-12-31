import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { Heart, House, LogOut, MapPin, Pencil, Plus, ReceiptText, RotateCcw, Settings, UserRound } from 'lucide-react'
import { dishById, dishes, pastOrders, person, places, restaurants, restById, taka } from '../data'
import { useStore } from '../lib/store'
import { DishRow, RestaurantCard, DishThumb } from '../components/cards'
import { btn, Button, cx, Field, isEmail, isPhone, Sheet, Toggle } from '../components/ui'

const tabs = [['profile', UserRound, 'Profile'], ['orders', ReceiptText, 'Orders'], ['addresses', MapPin, 'Addresses'], ['favourites', Heart, 'Favourites'], ['settings', Settings, 'Settings']] as const
type Tab = (typeof tabs)[number][0]

function Orders({ limit }: { limit?: number }) {
  const { add, say } = useStore()
  return (
    <ul className="space-y-4">
      {pastOrders.slice(0, limit).map((o) => { const r = restById(o.rest); const bad = o.status === 'Cancelled'; return (
        <li key={o.token} className="rounded-card bg-card p-4 shadow-card md:p-5">
          <div className="flex items-start gap-4 md:gap-6">
            <div className="w-16 shrink-0 border-r-2 border-dashed border-line md:w-20"><p className="text-sm text-mute">Token</p><p className="num text-[29px] leading-none md:text-[35px]">{o.token}</p></div>
            <div className="min-w-0 flex-1"><div className="flex items-baseline justify-between gap-3"><h3 className="display truncate text-[19px]"><Link to={`/restaurants/${r.id}`} className="hover:text-brand-deep">{r.name}</Link></h3><span className="num text-[18px]">{taka(o.total)}</span></div><p className="text-[15px] text-mute">{o.when}</p></div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4"><div className="flex gap-1.5">{o.items.map((i) => <DishThumb key={i} id={i} className="size-12" />)}</div><p className="min-w-0 flex-1 truncate text-[15px] text-ink-soft max-md:hidden">{o.items.map((i) => dishById(i).name).join(', ')}</p><span className={cx('text-[15px] font-semibold max-md:ml-auto', bad ? 'text-alert' : 'text-leaf-ink')}>{o.status}</span><Button kind="soft" className="!min-h-11 !px-4 max-md:w-full" onClick={() => { o.items.forEach((i) => add(i)); say(`Token ${o.token} is back in your cart`) }}><RotateCcw className="size-4" />Order again</Button></div>
        </li>) })}
    </ul>
  )
}

export default function Profile() {
  const { favs, place, setPlace, say, me, setMe, setSignedIn } = useStore()
  const save = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k)).trim(); setMe({ name: v('name'), email: v('email'), phone: v('phone') }); setEdit(false); say('Details saved') }
  const out = () => { setSignedIn(false); say('You are logged out') }
  const [params, setParams] = useSearchParams()
  const tab = (tabs.some(([t]) => t === params.get('tab')) ? params.get('tab') : 'profile') as Tab
  const [edit, setEdit] = useState(false)
  const pick = (t: Tab) => setParams(t === 'profile' ? {} : { tab: t }, { replace: true })
  useEffect(() => { document.querySelector('[aria-label="Profile sections"] [aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [tab])
  const head = (t: string, side?: React.ReactNode) => <div className="mb-5 flex min-h-11 items-center justify-between gap-4"><h2 className="display text-[25px] md:text-[32px]">{t}</h2>{side}</div>
  const favR = restaurants.filter((r) => favs.includes(r.id)); const favD = dishes.filter((d) => favs.includes(d.id))

  return (
    <div className="pb-28 md:pb-24">
      <section className="relative overflow-hidden bg-hero"><div aria-hidden="true" className="checker absolute -top-24 -right-16 size-[420px] rotate-12 [--a:var(--color-check-hero)] [--s:34px]" /><div className="wrap relative flex items-center gap-4 py-6 md:gap-7 md:py-12">
        <span className="num grid size-20 shrink-0 place-items-center rounded-full bg-solid text-on-solid text-[29px] md:size-28 md:text-[40px]"><span className="translate-y-0.5">{me.name[0].toUpperCase()}</span></span>
        <div className="min-w-0"><h1 className="display text-[29px] break-words md:text-[47px]">{me.name}</h1><p className="mt-1 md:text-lg">Eating with us since {person.since}</p></div>
        <dl className="ml-auto hidden gap-10 text-right lg:flex">{[['Orders', '38'], ['Balance', '৳240'], ['Favourites', String(favs.length)]].map(([k, v]) => <div key={k} className="flex flex-col-reverse"><dt>{k}</dt><dd className="num text-[37px] leading-none">{v}</dd></div>)}</dl>
      </div></section>
      <div className="wrap grid gap-6 max-lg:!px-0 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-14 lg:pt-10">
        <nav aria-label="Profile sections" className="border-b border-line bg-paper max-lg:sticky max-lg:top-15 max-lg:z-30 md:max-lg:top-[76px] lg:border-0"><ul className="scroll-x gap-1 max-lg:px-3 lg:sticky lg:top-28 lg:flex-col">
          {tabs.map(([id, I, t]) => <li key={id}><button type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => pick(id)} className={cx('relative flex min-h-13 items-center gap-3 px-3 font-medium transition lg:w-full lg:rounded-ctl lg:px-4', tab === id ? 'font-semibold' : 'text-ink-soft hover:text-ink')}>{tab === id && <motion.span layoutId="profile-tab" transition={{ type: 'spring', stiffness: 460, damping: 38 }} className="absolute inset-x-2 bottom-0 h-1 rounded-t-full bg-(--color-brand) lg:inset-0 lg:h-auto lg:rounded-ctl lg:bg-cream" />}<I className={cx('relative size-5 max-lg:hidden', tab === id && 'text-brand-deep')} /><span className="relative">{t}</span></button></li>)}
          <li className="mt-3 hidden border-t border-line pt-3 lg:block"><Link to="/login" onClick={out} className="flex min-h-13 items-center gap-3 rounded-ctl px-4 font-medium text-ink-soft hover:text-ink"><LogOut className="size-5" />Log out</Link></li>
        </ul></nav>

        <div key={tab} className="page max-lg:px-4 md:max-lg:px-[4vw]">
          {tab === 'profile' && <>
            {head('Your details', <Button kind="line" className="!min-h-11 !px-4" onClick={() => setEdit(true)}><Pencil className="size-4" />Edit</Button>)}
            <dl className="divide-y divide-line border-y border-line">{[['Name', me.name], ['Email', me.email], ['Phone', me.phone], ['Delivers to', `${place.label}, ${place.line}`]].map(([k, v]) => <div key={k} className="grid gap-0.5 py-4 sm:grid-cols-[160px_1fr]"><dt className="text-mute">{k}</dt><dd className="font-medium break-words">{v}</dd></div>)}</dl>
            <div className="mt-10">{head('Last orders', <button type="button" onClick={() => pick('orders')} className="min-h-11 font-semibold"><span className="border-b-2 border-brand hover:border-ink">See all</span></button>)}<Orders limit={2} /></div>
          </>}
          {tab === 'orders' && <>{head('Order history')}<Orders /></>}
          {tab === 'addresses' && <>{head('Saved addresses')}<ul className="grid gap-4 md:grid-cols-2">
            {places.map((p) => { const on = p.id === place.id; return <li key={p.id} className={cx('flex flex-col rounded-card border-2 bg-card p-5', on ? 'border-brand' : 'border-line')}><div className="flex items-center gap-3">{p.id === 'home' ? <House className="size-5" /> : <MapPin className="size-5" />}<h3 className="display text-[20px]">{p.label}</h3></div><p className="mt-3 font-medium">{p.line}</p><p className="mb-4 text-[15px] text-mute">{p.note}</p><div className="mt-auto">{on ? <p className="flex min-h-11 items-center font-semibold text-leaf-ink">Delivering here</p> : <Button kind="soft" className="!min-h-11 !px-4" onClick={() => { setPlace(p); say(`Delivering to ${p.label} now`) }}>Deliver here</Button>}</div></li> })}
            <li><button type="button" onClick={() => say('Add address, design only')} className="grid h-full min-h-44 w-full place-items-center rounded-card border-2 border-dashed border-edge font-semibold transition hover:border-ink hover:bg-cream"><span className="grid justify-items-center gap-2"><Plus className="size-6 text-brand-deep" />Add an address</span></button></li></ul></>}
          {tab === 'favourites' && <>{head('Favourite restaurants')}
            {favR.length ? <div className="grid gap-5 md:grid-cols-2">{favR.map((r) => <RestaurantCard key={r.id} r={r} />)}</div> : <p className="rounded-card bg-cream p-8 text-ink-soft">No restaurants saved yet. Tap the heart on one you like. <Link to="/restaurants" className="font-semibold text-ink underline">Browse restaurants</Link></p>}
            {favD.length > 0 && <div className="mt-10">{head('Favourite dishes')}<div className="grid gap-4 md:grid-cols-2">{favD.map((d) => <DishRow key={d.id} dish={d} />)}</div></div>}</>}
          {tab === 'settings' && <>{head('Account settings')}<div className="divide-y divide-line border-y border-line"><Toggle start label="Order updates" note="When the lid comes off, when the rider leaves, when they arrive" /><Toggle label="Offers and new restaurants" note="Twice a week at most" /><Toggle start label="Save paper" note="Skip printed receipts and cutlery" /><Toggle label="Vegetarian first" note="Show vegetarian dishes at the top" /></div>
            <div className="mt-8 flex flex-wrap gap-3"><Link to="/forgot" className={btn('line')}>Change password</Link><Link to="/login" onClick={out} className={btn('line', 'text-alert')}><LogOut className="size-4" />Log out</Link></div></>}
        </div>
      </div>
      <Sheet open={edit} onClose={() => setEdit(false)} title="Edit details" foot={<Button type="submit" form="edit" className="w-full">Save changes</Button>}><form id="edit" onSubmit={save} className="space-y-4"><Field label="Full name" name="name" required maxLength={60} autoComplete="name" defaultValue={me.name} /><Field label="Email" name="email" type="email" required check={isEmail} autoComplete="email" defaultValue={me.email} /><Field label="Phone" name="phone" type="tel" required check={isPhone} autoComplete="tel" defaultValue={me.phone} /></form></Sheet>
    </div>
  )
}
