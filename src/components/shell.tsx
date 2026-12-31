import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Bike, Briefcase, Check, ChevronDown, Compass, Heart, House, LocateFixed, LogIn, MapPin, Search, ShoppingBag, Store, User, UserPlus, Users } from 'lucide-react'
import { categories, person, places, restaurants } from '../data'
import { useStore } from '../lib/store'
import { btn, cx, Dropdown, menuItem, Sheet, Tick } from './ui'
import { Badge, Logo } from './logo'

const placeIcon = { home: House, work: Briefcase, ma: Users } as Record<string, typeof House>

export function LocationSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { place, setPlace, say } = useStore()
  return (
    <Sheet open={open} onClose={onClose} title="Deliver to">
      <div className="relative"><MapPin className="absolute top-4 left-4 size-5 text-brand" aria-hidden="true" /><input id="loc" aria-label="Search for an address" placeholder="Road, block or landmark" className="field !pl-12" /></div>
      <button type="button" className={cx(menuItem, 'mt-3 !px-2 text-brand-deep')} onClick={() => { say('This design does not read your location'); onClose() }}><LocateFixed className="size-5" />Use my current location</button>
      <ul className="mt-2 divide-y divide-line border-t border-line">
        {places.map((p) => { const I = placeIcon[p.id]; const on = p.id === place.id; return (
          <li key={p.id}><button type="button" aria-pressed={on} onClick={() => { setPlace(p); onClose() }} className="flex w-full items-center gap-4 py-4 text-left">
            <span className={cx('grid size-11 shrink-0 place-items-center rounded-ctl', on ? 'bg-brand' : 'bg-cream')}><I className="size-5" /></span>
            <span className="min-w-0 flex-1"><span className="block font-semibold">{p.label}</span><span className="block text-[15px] text-ink-soft">{p.line}</span></span><Tick on={on} round />
          </button></li>) })}
      </ul>
    </Sheet>
  )
}

export function SearchBox({ className, big }: { className?: string; big?: boolean }) {
  const go = useNavigate()
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const q = String(new FormData(e.currentTarget).get('q') ?? '').trim(); go(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore') }
  return (
    <form role="search" onSubmit={submit} className={cx('relative', className)}>
      <Search className={cx('pointer-events-none absolute left-4 size-5 text-mute', big ? 'top-[22px]' : 'top-3.5')} aria-hidden="true" />
      <input name="q" type="search" aria-label="Search dishes and kitchens" placeholder={big ? 'Try kacchi' : 'Search food'}
        className={cx('field !pl-12', big ? '!min-h-16 !rounded-[18px] !pr-36 text-lg shadow-card' : '!min-h-12 !py-2')} />
      {big && <button className={btn('primary', 'absolute top-2 right-2 !px-6')}>Search</button>}
    </form>
  )
}

function Header() {
  const { place, totals } = useStore()
  const [loc, setLoc] = useState(false)
  const { pathname } = useLocation()
  const go = useNavigate()
  const home = pathname === '/'
  const title = pathname.startsWith('/explore') ? 'Explore' : pathname === '/restaurants' ? 'Kitchens' : pathname === '/cart' ? 'Your cart' : pathname === '/checkout' ? 'Checkout' : pathname === '/track' ? 'Your order' : pathname === '/profile' ? 'Profile' : ''
  const bare = pathname.startsWith('/food/') || pathname.startsWith('/restaurants/')
  const nav = ({ isActive }: { isActive: boolean }) => cx('relative py-2 font-medium transition hover:text-brand-deep after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[3px] after:rounded-full after:bg-brand after:transition after:origin-left', isActive ? 'after:scale-x-100' : 'after:scale-x-0')
  return (
    <>
      {/* Desktop and tablet */}
      <header className="sticky top-0 z-40 hidden border-b border-line bg-paper md:block">
        <div className="wrap flex h-[76px] items-center gap-5 lg:gap-7">
          <Logo />
          <button type="button" onClick={() => setLoc(true)} className="flex min-h-11 min-w-0 items-center gap-2 rounded-ctl px-2 text-left transition hover:bg-cream">
            <MapPin className="size-5 shrink-0 text-brand" />
            <span className="min-w-0"><span className="block text-[13px] leading-tight text-mute">Deliver to {place.label}</span><span className="block max-w-[190px] truncate text-[15px] leading-tight font-semibold">{place.line}</span></span>
            <ChevronDown className="size-4 shrink-0" />
          </button>
          <nav aria-label="Main" className="ml-auto flex gap-6 lg:gap-8">
            <NavLink to="/explore" className={nav}>Explore</NavLink><NavLink to="/restaurants" className={nav}>Kitchens</NavLink><NavLink to="/track" className={cx(nav({ isActive: pathname === '/track' }), 'hidden lg:block')}>Track order</NavLink>
          </nav>
          {!home && <SearchBox className="hidden w-60 xl:block" />}
          <Dropdown label="Account menu" className="grid size-12 place-items-center rounded-full border-[1.5px] border-line bg-white transition hover:border-ink" trigger={<User className="size-5" />}>
            {(close) => <>
              <div className="px-3 pt-2 pb-3"><p className="font-semibold">{person.name}</p><p className="text-sm text-mute">{person.email}</p></div>
              <div className="border-t border-line pt-2">
                {([['/profile', User, 'Your profile'], ['/profile?tab=favourites', Heart, 'Favourites'], ['/track', Bike, 'Track order'], ['/login', LogIn, 'Log in'], ['/signup', UserPlus, 'Create account']] as const).map(([to, I, t]) => <Link key={to} to={to} onClick={close} className={menuItem}><I className="size-[18px] text-mute" />{t}</Link>)}
              </div>
            </>}
          </Dropdown>
          <Link to="/cart" className={btn('dark', '-ml-2 !px-4')} aria-label={`Cart, ${totals.count} items`}><ShoppingBag className="size-5" /><span className="num translate-y-px text-lg">{totals.count}</span></Link>
        </div>
      </header>

      {/* Phone */}
      {!bare && (
        <header className="sticky top-0 z-40 bg-paper pt-[env(safe-area-inset-top)] md:hidden">
          {home ? (
            <div className="flex items-center gap-3 px-4 py-2.5">
              <Badge className="size-11 shrink-0" />
              <button type="button" onClick={() => setLoc(true)} className="min-w-0 flex-1 text-left">
                <span className="flex items-center gap-1 text-[13px] leading-tight text-mute">Deliver to {place.label}<ChevronDown className="size-3.5" /></span><span className="block truncate leading-snug font-semibold">{place.line}</span>
              </button>
              <Link to="/profile" aria-label="Profile" className="num grid size-11 shrink-0 place-items-center rounded-full bg-cream text-lg"><span className="translate-y-px">SR</span></Link>
            </div>
          ) : (
            <div className="flex h-15 items-center gap-1 border-b border-line px-2">
              <button type="button" aria-label="Back" onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full active:bg-cream"><ArrowLeft className="size-6" /></button>
              <span className="display translate-y-px text-[24px]">{title}</span>
            </div>
          )}
        </header>
      )}
      <LocationSheet open={loc} onClose={() => setLoc(false)} />
    </>
  )
}

function BottomNav() {
  const { totals } = useStore()
  const { pathname } = useLocation()
  if (pathname.startsWith('/food/') || pathname === '/cart' || pathname === '/checkout') return null
  const items = [['/', House, 'Home'], ['/explore', Compass, 'Explore'], ['/cart', ShoppingBag, 'Cart'], ['/track', Bike, 'Orders'], ['/profile', User, 'Profile']] as const
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-5 px-1 py-2">
        {items.map(([to, I, t]) => (
          <li key={to}><NavLink to={to} end={to === '/'} className="flex flex-col items-center gap-0.5 rounded-xl text-[13px] font-medium">
            {({ isActive }) => <>
              <span className="relative grid h-8 w-16 place-items-center">
                {isActive && <motion.span layoutId="nav-pill" transition={{ type: 'spring', stiffness: 480, damping: 38 }} className="absolute inset-0 rounded-full bg-brand" />}
                <I className="relative size-[22px]" strokeWidth={isActive ? 2.4 : 1.9} />
                {to === '/cart' && totals.count > 0 && <span className="num absolute -top-1 right-2 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[13px] leading-none text-white"><span className="translate-y-px">{totals.count}</span></span>}
              </span>
              <span className={isActive ? 'font-semibold' : 'text-ink-soft'}>{t}</span>
            </>}
          </NavLink></li>
        ))}
      </ul>
    </nav>
  )
}

function Toast() {
  const { toast } = useStore()
  const { pathname } = useLocation()
  const high = pathname.startsWith('/food/') || pathname === '/cart' || pathname === '/checkout'
  return (
    <div role="status" className={cx('pointer-events-none fixed inset-x-4 z-50 flex justify-center md:bottom-8', high ? 'bottom-28' : 'bottom-24')}>
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.2 }} className="on-dark pointer-events-auto flex max-w-md items-center gap-3 rounded-ctl bg-ink py-3 pr-5 pl-3 text-[15px] font-medium text-white shadow-lift">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-leaf"><Check className="size-4" strokeWidth={3} /></span>{toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Footer() {
  const col = (h: string, links: [string, string][]) => <div><h3 className="font-semibold">{h}</h3><ul className="mt-3 space-y-1">{links.map(([t, to]) => <li key={t}><Link to={to} className="inline-flex min-h-9 items-center text-white/75 transition hover:text-brand">{t}</Link></li>)}</ul></div>
  return (
    <footer className="on-dark overflow-hidden bg-ink pb-24 text-white md:pb-0">
      <div className="wrap grid gap-10 pt-14 md:grid-cols-[1.4fr_2fr] md:pt-20">
        <div><Logo light /><p className="mt-5 max-w-[34ch] text-lg text-white/80">Good food from the kitchens down your road.</p>
          <p className="mt-6 flex items-center gap-2 text-white/75"><Store className="size-5 text-brand" />{restaurants.length} kitchens, open 6 AM to 3 AM</p></div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {col('Eat', [...categories.slice(0, 4).map((c): [string, string] => [c.name, `/explore?cat=${c.id}`]), ['All food', '/explore']])}
          {col('Kitchens', [...restaurants.slice(0, 4).map((r): [string, string] => [r.name, `/restaurants/${r.id}`]), ['All kitchens', '/restaurants']])}
          {col('You', [['Your profile', '/profile'], ['Track an order', '/track'], ['Your cart', '/cart'], ['Log in', '/login'], ['Create account', '/signup']])}
        </div>
      </div>
      <div className="wrap mt-12 text-sm text-white/65"><div className="flex flex-col gap-3 border-t border-white/15 py-6 md:flex-row md:items-center md:justify-between md:gap-8"><p>© 2026 FOODZY. UI design concept: kitchens, prices, people and reviews are sample content. Photos from Unsplash.</p><p className="shrink-0 text-base text-white/80 max-md:order-first">Built by <span className="font-semibold text-white">Tariful Hoque</span></p></div></div>
    </footer>
  )
}

export function Shell() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-lg bg-ink px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <Header />
      <main id="main" key={pathname} className="page"><Outlet /></main>
      {!['/cart', '/checkout'].includes(pathname) && <div className={pathname === '/' ? '' : 'max-md:hidden'}><Footer /></div>}
      <BottomNav /><Toast />
    </>
  )
}

export function StickyBar({ children }: { children: ReactNode }) {
  return <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] md:hidden">{children}</div>
}
