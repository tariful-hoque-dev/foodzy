import { Suspense, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Bike, Briefcase, Check, ChevronDown, Compass, Heart, House, LocateFixed, LogOut, MapPin, Menu, Search, SearchX, ShoppingBag, User, Users, X } from 'lucide-react'
import { categories, dishById, dishes, dishText, hit, places, plain, restaurants, restById, restText, searchPath, taka } from '../data'
import { DHAKA_PLACES, loadDhaka, type Dhaka } from '../lib/dhaka'
import { useBack, usePath, useScroll } from '../lib/nav'
import { useStore } from '../lib/store'
import Catch from './guard'
import { btn, Button, cx, Dropdown, Field, IconButton, isEmail, menuItem, PageSkeleton, Photo, Rating, Sheet, Stepper, ThemeButton, Tick } from './ui'
import { Badge, Hat, Logo } from './logo'
import { DishThumb, Mark, Price } from './cards'

const placeIcon = { home: House, work: Briefcase, ma: Users } as Record<string, typeof House>
const links = [['/', 'Home'], ['/explore', 'Explore'], ['/restaurants', 'Restaurants'], ['/offers', 'Offers'], ['/about', 'About us']] as const

/* ---------- Panels: address, search, cart, tablet menu ---------- */
export function LocationSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { place, setPlace, say } = useStore()
  const [q, setQ] = useState('')
  const list = places.filter((p) => hit(q, `${p.label} ${p.line}`))
  return (
    <Sheet open={open} onClose={onClose} title="Deliver to">
      <div className="relative"><Search className="absolute top-[17px] left-4 size-5 text-mute" aria-hidden="true" /><input aria-label="Search your saved addresses" placeholder="Search your saved addresses" value={q} onChange={(e) => setQ(e.target.value)} className="field !pl-12" /></div>
      <button type="button" className={cx(menuItem, 'mt-3 !px-2 text-brand-deep')} onClick={() => { say('This design does not read your location'); onClose() }}><LocateFixed className="size-5" />Use my current location</button>
      <ul className="mt-2 divide-y divide-line border-t border-line">
        {list.map((p) => { const I = placeIcon[p.id]; const on = p.id === place.id; return (
          <li key={p.id}><button type="button" aria-pressed={on} onClick={() => { setPlace(p); onClose() }} className="flex w-full items-center gap-4 py-4 text-left">
            <span className={cx('grid size-12 shrink-0 place-items-center rounded-ctl transition', on ? 'bg-brand' : 'bg-cream')}><I className="size-5" /></span>
            <span className="min-w-0 flex-1"><span className="block font-semibold">{p.label}</span><span className="block text-[15px] text-ink-soft">{p.line}</span></span><Tick on={on} round />
          </button></li>) })}
        {!list.length && <li className="py-8 text-center text-ink-soft">No saved address matches “{q}”.</li>}
      </ul>
    </Sheet>
  )
}

const resultRow = 'flex items-center gap-4 rounded-ctl p-2 transition hover:bg-cream'
function SearchPanel() {
  const { panel, setPanel } = useStore()
  const go = useNavigate()
  const [q, setQ] = useState('')
  const open = panel === 'search'
  const close = () => setPanel(null)
  const t = plain(q)
  const foods = t ? dishes.filter((d) => hit(q, dishText(d))).sort((a, b) => Number(hit(q, b.name)) - Number(hit(q, a.name))).slice(0, 5) : []
  const rests = t ? restaurants.filter((r) => hit(q, restText(r))).slice(0, 3) : []
  const [city, setCity] = useState<Dhaka>()
  useEffect(() => { if (open) loadDhaka().then(setCity, () => {}) }, [open])
  const real = t.length > 1 && city ? city.places.filter((p) => hit(q, p[0])).sort((a, b) => Number(plain(b[0]).startsWith(t)) - Number(plain(a[0]).startsWith(t))) : []
  const submit = (e: FormEvent) => { e.preventDefault(); close(); go(real.length && !foods.length && !rests.length ? `/dhaka?q=${encodeURIComponent(q.trim())}` : searchPath(q)) }
  return (
    <Sheet open={open} onClose={close} title="Search" side="top" bare>
      <div className="wrap max-w-[980px]! pt-4 pb-8 md:pt-8 md:pb-10">
        <form role="search" onSubmit={submit} className="flex items-center gap-2">
          <div className="relative flex-1"><Search className="absolute top-1/2 left-5 size-5 -translate-y-1/2 text-brand-deep" aria-hidden="true" /><input type="search" autoFocus aria-label="Search dishes and restaurants" placeholder="Search a dish or restaurant" value={q} onChange={(e) => setQ(e.target.value)} className="field !min-h-15 !rounded-full !pl-13 md:text-lg" /></div>
          <IconButton label="Close search" onClick={close}><X className="size-6" /></IconButton>
        </form>
        {!t ? (
          <div className="mt-7 grid gap-8 md:grid-cols-[1fr_1.5fr]">
            <div><h2 className="font-bold">Popular searches</h2><div className="mt-3 flex flex-wrap gap-2">{['Kacchi', 'Ramen', 'Burger', 'Singara', 'Pizza', 'Mango'].map((x) => <button key={x} type="button" onClick={() => setQ(x)} className="min-h-11 rounded-full bg-cream px-4.5 font-medium transition hover:bg-brand-soft">{x}</button>)}</div></div>
            <div><h2 className="font-bold">Jump to a craving</h2><ul className="mt-3 grid grid-cols-2 gap-1 sm:grid-cols-3">{categories.slice(0, 9).map((c) => <li key={c.id}><Link to={`/explore?cat=${c.id}`} onClick={close} className={cx(resultRow, 'gap-3 font-medium')}><Photo id={c.photo} alt="" sizes="48px" className="size-11 rounded-full" />{c.name}</Link></li>)}</ul></div>
          </div>
        ) : foods.length + rests.length + real.length ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2 md:gap-10" aria-live="polite">
            {foods.length > 0 && <div><h2 className="mb-2 font-bold">Food</h2><ul>{foods.map((d) => <li key={d.id}><Link to={`/food/${d.id}`} onClick={close} className={resultRow}><DishThumb id={d.id} className="size-14" /><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{d.name}</span><span className="block truncate text-sm text-mute">{restById(d.rest).name}</span></span><Price dish={d} className="text-base" /></Link></li>)}</ul></div>}
            {rests.length + real.length > 0 && <div className="space-y-6">{rests.length > 0 && <div><h2 className="mb-2 font-bold">Restaurants</h2><ul>{rests.map((r) => <li key={r.id}><Link to={`/restaurants/${r.id}`} onClick={close} className={resultRow}><Mark r={r} /><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{r.name}</span><span className="block truncate text-sm text-mute">{r.cuisines.join(', ')} in {r.area}</span></span><Rating value={r.rating} /></Link></li>)}</ul></div>}
              {real.length > 0 && city && <div><h2 className="mb-2 font-bold">On the Dhaka map</h2><ul>{real.slice(0, 4).map((p) => <li key={p[0] + p[1]}><Link to={`/dhaka?q=${encodeURIComponent(p[0])}&area=${encodeURIComponent(city.areas[p[3]][0])}`} onClick={close} className={resultRow}><span className="grid size-14 shrink-0 place-items-center rounded-ctl bg-cream text-brand-deep"><MapPin className="size-5" /></span><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{p[0]}</span><span className="block truncate text-sm text-mute">{city.types[p[4]]} in {city.areas[p[3]][0]}</span></span></Link></li>)}</ul>{real.length > 4 && <Link to={`/dhaka?q=${encodeURIComponent(q.trim())}`} onClick={close} className="ml-2 inline-flex min-h-11 items-center font-semibold underline decoration-brand decoration-2 underline-offset-4">All {real.length} on the map</Link>}</div>}
            </div>}
            <button type="button" onClick={submit} className={btn('dark', 'md:col-span-2 md:justify-self-start')}>See all results<ArrowRight className="size-5" /></button>
          </div>
        ) : <div className="grid justify-items-center py-12 text-center"><SearchX className="size-9 text-brand" /><p className="mt-3 text-lg font-semibold">Nothing found for “{q.trim()}”</p><p className="text-ink-soft">Try a dish, an ingredient or an area.</p></div>}
      </div>
    </Sheet>
  )
}

function CartDrawer() {
  const { panel, setPanel, lines, setQty, totals: t } = useStore()
  const close = () => setPanel(null)
  return (
    <Sheet open={panel === 'cart'} onClose={close} title={`Your cart${t.count ? ` (${t.count})` : ''}`} side="right"
      foot={lines.length ? <><div className="flex items-baseline justify-between"><span className="text-ink-soft">Total with delivery and VAT</span><span className="num text-[26px]">{taka(t.total)}</span></div><div className="mt-4 grid grid-cols-[1fr_1.5fr] gap-2"><Link to="/cart" onClick={close} className={btn('line')}>View cart</Link><Link to="/checkout" onClick={close} className={btn()}>Checkout<ArrowRight className="size-5" /></Link></div></> : undefined}>
      {lines.length ? (
        <ul className="divide-y divide-line">
          {lines.map((l) => { const d = dishById(l.dish); return (
            <li key={l.key} className="flex gap-4 py-4"><DishThumb id={d.id} className="size-20" />
              <div className="min-w-0 flex-1"><p className="leading-snug font-semibold"><Link to={`/food/${d.id}`} onClick={close} className="hover:text-brand-deep">{d.name}</Link></p><p className="truncate text-sm text-mute">{l.picks.join(', ') || restById(d.rest).name}</p>
                <div className="mt-2 flex items-center justify-between"><Stepper small removable qty={l.qty} onChange={(n) => setQty(l.key, n)} /><span className="num text-lg">{taka(l.unit * l.qty)}</span></div></div></li>) })}
        </ul>
      ) : (
        <div className="grid h-full place-content-center justify-items-center py-12 text-center"><span className="grid size-24 place-items-center rounded-full bg-cream text-brand"><Hat className="w-14" /></span><p className="display mt-5 text-[24px]">Nothing here yet</p><p className="mt-2 max-w-[28ch] text-ink-soft">Add a dish and it will wait for you here.</p><Link to="/explore" onClick={close} className={btn('primary', 'mt-6')}>Explore food</Link></div>
      )}
    </Sheet>
  )
}

function MenuDrawer() {
  const { panel, setPanel, signedIn, setSignedIn, say } = useStore()
  const close = () => setPanel(null)
  return (
    <Sheet open={panel === 'menu'} onClose={close} title="Menu" side="right"
      foot={signedIn ? <Button kind="line" className="w-full" onClick={() => { setSignedIn(false); close(); say('You are logged out') }}><LogOut className="size-5" />Log out</Button> : <div className="grid grid-cols-2 gap-2"><Link to="/login" onClick={close} className={btn('line')}>Log in</Link><Link to="/signup" onClick={close} className={btn('dark')}>Sign up</Link></div>}>
      <nav aria-label="All pages"><ul className="space-y-1">{[...links, ['/dhaka', 'Dhaka map'], ['/track', 'Track your order'], ['/profile', 'Your profile']].map(([to, t]) => <li key={to}><NavLink to={to} end={to === '/'} onClick={close} className={({ isActive }) => cx('display flex min-h-14 items-center justify-between rounded-ctl px-4 text-[22px] transition', isActive ? 'bg-brand' : 'hover:bg-cream')}>{t}<ArrowRight className="size-5" /></NavLink></li>)}</ul></nav>
    </Sheet>
  )
}

/* ---------- Header ---------- */
const titles: Record<string, string> = { '/explore': 'Explore food', '/restaurants': 'Restaurants', '/dhaka': 'Dhaka map', '/offers': 'Offers', '/about': 'About us', '/cart': 'Your cart', '/checkout': 'Checkout', '/track': 'Your order', '/profile': 'Profile' }
const CountDot = ({ n, className }: { n: number; className?: string }) => n ? <span key={n} className={cx('num bump grid h-5 min-w-5 place-items-center rounded-full px-1 text-xs', className)}>{n}</span> : null

function Header() {
  const { place, totals, setPanel, signedIn, setSignedIn, say, me } = useStore()
  const pathname = usePath(), back = useBack('/')
  const [down, setDown] = useState(false)
  useEffect(() => { const f = () => setDown(window.scrollY > 12); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f) }, [])
  const home = pathname === '/'
  const bare = pathname.startsWith('/food/') || pathname.startsWith('/restaurants/')
  return (
    <>
      {/* Desktop and tablet */}
      <header className={cx('sticky top-0 z-40 hidden bg-paper transition-shadow duration-300 md:block', down && 'shadow-[0_1px_0_var(--color-line),0_12px_30px_-18px_rgb(32_33_36/.3)]')}>
        <div className="wrap flex h-[80px] items-center gap-3 lg:gap-4 xl:gap-5">
          <Logo />
          <button type="button" aria-label={`Deliver to ${place.label}, ${place.line}. Change`} onClick={() => setPanel('place')} className="flex min-h-11 min-w-0 items-center gap-2 lg:max-xl:shrink-0 rounded-full bg-cream py-1.5 pr-3 pl-3 text-left transition hover:bg-brand-soft">
            <MapPin className="size-[18px] shrink-0 text-brand-deep" /><span className="max-w-[200px] truncate text-[15px] font-semibold lg:max-xl:hidden">{place.line}</span><ChevronDown className="size-4 shrink-0" />
          </button>
          <nav aria-label="Main" className="mx-auto hidden lg:block"><ul className="flex">
            {links.map(([to, t]) => <li key={to}><NavLink to={to} end={to === '/'} className={({ isActive }) => cx('relative grid min-h-11 place-items-center px-2.5 text-[15px] whitespace-nowrap font-semibold transition xl:px-4', isActive ? '' : 'text-ink-soft hover:text-ink')}>{({ isActive }) => <>{t}{isActive && <motion.span layoutId="nav-line" transition={{ type: 'spring', stiffness: 460, damping: 38 }} className="absolute inset-x-2.5 bottom-0.5 h-[3px] rounded-full bg-brand xl:inset-x-4" />}</>}</NavLink></li>)}
          </ul></nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <IconButton label="Search" onClick={() => setPanel('search')} className="!size-12 !bg-transparent hover:!bg-cream"><Search className="size-[22px]" /></IconButton>
            <ThemeButton className="!size-12 !bg-transparent hover:!bg-cream" />
            <button type="button" data-cart onClick={() => setPanel('cart')} aria-label={`Open cart, ${totals.count} items`} className={btn('primary', '!gap-2.5 !px-4.5')}><ShoppingBag className="size-5" /><span key={totals.count} className="num bump">{totals.count}</span></button>
            <div className="hidden items-center gap-2 lg:flex">
              {signedIn ? (
                <Dropdown label="Account menu" className="num grid size-12 place-items-center rounded-full bg-solid text-on-solid transition hover:bg-solid-hover" trigger={me.name.trim()[0].toUpperCase()}>
                  {(close) => <>
                    <div className="px-3.5 pt-2 pb-3"><p className="font-bold">{me.name}</p><p className="text-sm text-mute">{me.email}</p></div>
                    <div className="border-t border-line pt-2">{([['/profile', User, 'Your profile'], ['/profile?tab=favourites', Heart, 'Favourites'], ['/track', Bike, 'Track order']] as const).map(([to, I, t]) => <Link key={to} to={to} onClick={close} className={menuItem}><I className="size-[18px] text-mute" />{t}</Link>)}
                      <button type="button" className={menuItem} onClick={() => { close(); setSignedIn(false); say('You are logged out') }}><LogOut className="size-[18px] text-mute" />Log out</button></div>
                  </>}
                </Dropdown>
              ) : <><Link to="/login" className={btn('ghost', '!px-4 max-xl:!hidden')}>Log in</Link><Link to="/signup" className={btn('dark', '!px-5')}>Sign up</Link></>}
            </div>
            <IconButton label="Menu" onClick={() => setPanel('menu')} className="!size-12 !bg-cream lg:!hidden"><Menu className="size-[22px]" /></IconButton>
          </div>
        </div>
      </header>

      {/* Phone */}
      {!bare && (
        <header className={cx('sticky top-0 z-40 pt-[env(safe-area-inset-top)] md:hidden', home ? 'bg-hero' : 'border-b border-line bg-paper')}>
          {home ? (
            <div className="flex items-center gap-3 px-4 py-2.5">
              <Badge className="size-11 shrink-0" />
              <button type="button" onClick={() => setPanel('place')} className="min-w-0 flex-1 text-left">
                <span className="flex items-center gap-1 text-[13px] leading-tight font-medium">Deliver to {place.label}<ChevronDown className="size-3.5" /></span><span className="block truncate leading-snug font-bold">{place.line}</span>
              </button>
              <ThemeButton className="!bg-transparent" /><IconButton label="Menu" onClick={() => setPanel('menu')} className="!bg-solid !text-on-solid"><Menu className="size-5" /></IconButton>
            </div>
          ) : (
            <div className="flex h-15 items-center gap-1 px-2">
              <button type="button" aria-label="Back" onClick={back} className="grid size-11 place-items-center rounded-full active:bg-cream"><ArrowLeft className="size-6" /></button>
              <span className="display flex-1 truncate text-[20px]">{titles[pathname] ?? 'Page not found'}</span>
              <ThemeButton className="!bg-transparent" />
              {!['/cart', '/checkout'].includes(pathname) && <IconButton label="Search" onClick={() => setPanel('search')} className="!bg-transparent"><Search className="size-[22px]" /></IconButton>}
            </div>
          )}
        </header>
      )}
    </>
  )
}

function BottomNav() {
  const { totals } = useStore()
  const pathname = usePath()
  if (pathname.startsWith('/food/') || pathname === '/cart' || pathname === '/checkout') return null
  const items = [['/', House, 'Home'], ['/explore', Compass, 'Explore'], ['/cart', ShoppingBag, 'Cart'], ['/track', Bike, 'Orders'], ['/profile', User, 'Profile']] as const
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 rounded-t-[24px] bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_0_var(--color-line),0_-12px_30px_-16px_rgb(32_33_36/.25)] md:hidden">
      <ul className="grid grid-cols-5 px-2 py-2">
        {items.map(([to, I, t]) => to === '/cart' ? (
          <li key={to} className="grid place-items-center"><Link to={to} data-cart aria-label={`Cart, ${totals.count} items`} className="relative grid size-13 place-items-center rounded-full bg-solid text-on-solid transition active:scale-95"><ShoppingBag className="size-[22px]" /><CountDot n={totals.count} className="absolute -top-0.5 -right-0.5 bg-brand text-coal ring-2 ring-card" /></Link></li>
        ) : (
          <li key={to}><NavLink to={to} end={to === '/'} className="flex flex-col items-center gap-0.5 rounded-xl text-[13px]">
            {({ isActive }) => <>
              <span className="relative grid h-8 w-14 place-items-center">{isActive && <motion.span layoutId="nav-pill" transition={{ type: 'spring', stiffness: 480, damping: 38 }} className="absolute inset-0 rounded-full bg-brand" />}<I className="relative size-[22px]" strokeWidth={isActive ? 2.4 : 1.9} /></span>
              <span className={isActive ? 'font-bold' : 'font-medium text-ink-soft'}>{t}</span>
            </>}
          </NavLink></li>
        ))}
      </ul>
    </nav>
  )
}

export function Toast() {
  const { toast, setPanel, hush } = useStore()
  const pathname = usePath()
  const high = pathname.startsWith('/food/') || pathname === '/cart' || ['/checkout', '/login', '/signup', '/forgot'].includes(pathname)
  return (
    <div role="status" className={cx('pointer-events-none fixed inset-x-4 z-50 flex justify-center md:inset-x-auto md:right-8 md:bottom-8', high ? 'bottom-28' : 'bottom-26')}>
      <AnimatePresence mode="popLayout">
        {toast && (
          <motion.div key={toast.id} initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }} className="on-dark pointer-events-auto flex w-full max-w-[400px] items-center gap-3 rounded-[20px] bg-night p-2.5 text-[15px] text-white shadow-lift ring-1 ring-white/10 md:w-auto md:min-w-[320px]">
            {toast.dish ? <DishThumb id={toast.dish} className="size-13 !rounded-[13px]" /> : <span className="m-1 grid size-9 shrink-0 place-items-center rounded-full bg-leaf"><Check className="size-5" strokeWidth={3} /></span>}
            <span className="min-w-0 flex-1 leading-snug">{toast.cart && <span className="block text-sm text-white/70">Added to cart</span>}<span className={cx('block font-semibold', toast.cart && 'truncate')}>{toast.text}</span></span>
            {toast.cart ? <button type="button" onClick={() => { hush(); setPanel('cart') }} className="min-h-11 rounded-full bg-brand px-4 font-semibold text-coal transition hover:bg-brand-hover">View</button> : <button type="button" aria-label="Dismiss" onClick={hush} className="grid size-11 place-items-center rounded-full text-white/70 hover:text-white"><X className="size-4" /></button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- Footer ---------- */
function Newsletter() {
  const [done, setDone] = useState(false)
  return (
    <div className="grid items-end gap-8 pb-12 md:pb-16 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
      <div><h2 className="display text-[34px] md:text-[52px]">One good dish in your inbox, every Friday.</h2><p className="mt-4 max-w-[46ch] text-white/75 md:text-lg">A new menu, a code worth using and nothing else.</p></div>
      {done ? <p role="status" className="flex items-center gap-4 rounded-card bg-white/10 p-5"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-leaf"><Check className="size-5" strokeWidth={3} /></span><span><span className="block font-semibold">You are on the list</span><span className="text-white/75">This is a design preview, so nothing was sent or saved.</span></span></p> : (
        <form onSubmit={(e) => { e.preventDefault(); setDone(true) }} className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <Field label="Email" type="email" placeholder="you@example.com" autoComplete="off" required check={isEmail} className="flex-1 [&_.field]:text-ink [&_[role=alert]]:!text-[#ffb59e]" />
          <button className={btn('primary', 'min-h-[54px] sm:mt-[29px]')}>Subscribe</button>
        </form>
      )}
    </div>
  )
}

function Footer() {
  const col = (h: string, items: [string, string][]) => <div><h3 className="font-bold">{h}</h3><ul className="mt-3 space-y-0.5">{items.map(([t, to]) => <li key={t}><Link to={to} className="inline-flex min-h-10 items-center text-white/70 transition hover:text-brand">{t}</Link></li>)}</ul></div>
  return (
    <footer className="on-dark overflow-hidden bg-night pb-28 text-white md:pb-0">
      <div className="checker h-7 [--a:var(--color-brand)]" aria-hidden="true" />
      <div className="wrap pt-14 md:pt-20">
        <Newsletter />
        <div className="grid gap-10 border-t border-white/15 pt-12 md:grid-cols-[1.3fr_2.4fr] md:pt-14">
          <div><Logo light /><p className="display mt-6 text-[26px]">Good Food.<br />Great Moments.</p></div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-4">
            {col('Eat', [...categories.slice(0, 4).map((c): [string, string] => [c.name, `/explore?cat=${c.id}`]), ['All food', '/explore']])}
            {col('Restaurants', [...restaurants.slice(0, 4).map((r): [string, string] => [r.name, `/restaurants/${r.id}`]), ['All restaurants', '/restaurants'], ['Dhaka map', '/dhaka']])}
            {col('FOODZY', [['Offers', '/offers'], ['About us', '/about'], ['How it works', '/#how']])}
            {col('You', [['Your profile', '/profile'], ['Track an order', '/track'], ['Your cart', '/cart'], ['Log in', '/login'], ['Sign up', '/signup']])}
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 py-7 text-sm text-white/60 md:flex-row md:items-center md:justify-between md:gap-8"><p className="max-w-[80ch]">© 2026 FOODZY. A UI design concept: restaurants, menus, prices, ratings and people are sample content. The {DHAKA_PLACES.toLocaleString('en-US')} places on the Dhaka map are real, © OpenStreetMap contributors (ODbL). Photos from Unsplash.</p><p className="shrink-0 text-base text-white/80 max-md:order-first md:text-right">Built by <span className="font-bold text-white">Tariful Hoque</span><span className="mt-1 block text-sm text-white/70">IT Intern, AIC Wing, YSSE</span></p></div>
      </div>
    </footer>
  )
}

export function Shell() {
  const { key } = useLocation(), pathname = usePath()
  const { panel, setPanel } = useStore()
  useScroll()
  useEffect(() => setPanel(null), [key]) // Back while a panel is open closes it too
  useEffect(() => {
    const id = pathname.split('/')[2]
    const name = pathname.startsWith('/food/') ? dishById(id)?.name : pathname.startsWith('/restaurants/') ? restById(id)?.name : titles[pathname]
    document.title = name ? `${name} | FOODZY` : pathname === '/' ? 'FOODZY food delivery' : 'Page not found | FOODZY'
  }, [pathname])
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-lg bg-solid px-4 py-3 text-on-solid focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <Header />
      <main id="main" key={pathname} className="page min-h-dvh"><Catch at={pathname}><Suspense fallback={<PageSkeleton />}><Outlet /></Suspense></Catch></main>
      {!['/cart', '/checkout'].includes(pathname) && <div className={cx(!['/', '/about', '/offers'].includes(pathname) && 'max-md:hidden')}><Footer /></div>}
      <BottomNav />
      <LocationSheet open={panel === 'place'} onClose={() => setPanel(null)} />
      <SearchPanel /><CartDrawer /><MenuDrawer /><Toast />
    </>
  )
}

export function StickyBar({ children }: { children: ReactNode }) {
  return <div className="fixed inset-x-0 bottom-0 z-40 rounded-t-[24px] bg-card px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[0_-1px_0_var(--color-line),0_-12px_30px_-16px_rgb(32_33_36/.25)] md:hidden">{children}</div>
}
