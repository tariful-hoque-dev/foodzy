import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { ArrowLeft, ArrowRight, ChevronDown, EllipsisVertical, MapPin, Search, Share, Smartphone } from 'lucide-react'
import { categories, dishById, dishes, plates, restaurants, restById, sampleReviews, shots, taka, type CategoryId } from '../data'
import { useStore } from '../lib/store'
import { AddButton, DishCard, DishThumb, Mark, Price, RestaurantCard } from '../components/cards'
import { Promos } from '../components/promos'
import { PhoneHome, PhoneTrack } from '../components/phone'
import { Flight } from '../components/flight'
import { MapArt } from '../components/map'
import { Hat } from '../components/logo'
import { btn, Button, Chip, cx, IconButton, Photo, Plate, Rating, Reveal, SectionHead, Sheet } from '../components/ui'

/* ---------- Hero ---------- */
const table = [
  { shot: plates.ramen, dish: 'ramen' }, { shot: plates.pizza, dish: 'farmhouse' }, { shot: plates.bowl, dish: 'salmon-bowl' }, { shot: plates.noodles, dish: 'coconut-noodles' },
]

function HeroSearch() {
  const { place, setPanel } = useStore()
  const go = useNavigate()
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const q = String(new FormData(e.currentTarget).get('q') ?? '').trim(); go(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore') }
  return (
    <form role="search" onSubmit={submit} className="flex items-center rounded-full bg-card p-1.5 shadow-lift md:p-2">
      <button type="button" onClick={() => setPanel('place')} className="hidden min-h-14 max-w-[210px] shrink-0 items-center gap-3 rounded-full pr-4 pl-5 text-left transition hover:bg-cream xl:flex">
        <MapPin className="size-5 shrink-0 text-brand-deep" /><span className="min-w-0"><span className="block text-[13px] leading-tight text-mute">Deliver to</span><span className="block truncate text-[15px] leading-snug font-semibold">{place.line}</span></span><ChevronDown className="size-4 shrink-0" />
      </button>
      <span className="mx-1 hidden h-8 w-px bg-line xl:block" />
      <div className="relative flex-1"><Search className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-mute" aria-hidden="true" /><input type="search" name="q" aria-label="Search food or restaurants" placeholder="Search food or restaurants" className="h-12 w-full min-w-0 rounded-full md:h-14 bg-transparent pr-3 pl-12 outline-none focus-visible:ring-3 focus-visible:ring-brand/40 md:text-[17px]" /></div>
      <button aria-label="Find food" className={btn('dark', 'max-lg:!size-12 max-lg:!px-0 lg:min-h-14')}><span className="max-lg:hidden">Find food</span><ArrowRight className="size-5 lg:hidden" /></button>
    </form>
  )
}

function Hero() {
  const [i, setI] = useState(0)
  const { shot, dish: id } = table[i]
  const dish = dishById(id)
  const still = useReducedMotion()
  const { scrollY } = useScroll()
  const spin = useTransform(scrollY, [0, 900], [0, still ? 0 : 50])
  // the whole table leans toward the pointer, and pitches forward as the page starts to move
  const mx = useMotionValue(0), my = useMotionValue(0), lean = { stiffness: 140, damping: 16 }
  const ry = useSpring(useTransform(mx, [-1, 1], [-15, 15]), lean), rx = useSpring(useTransform([my, scrollY], ([y, s]: number[]) => (still ? 0 : y * -12 + Math.min(26, s / 22))), lean)
  return (
    <section className="relative overflow-hidden bg-hero max-md:rounded-b-[36px]" onPointerMove={(e) => { if (still || e.pointerType !== 'mouse') return; const b = e.currentTarget.getBoundingClientRect(); mx.set(((e.clientX - b.left) / b.width) * 2 - 1); my.set(((e.clientY - b.top) / b.height) * 2 - 1) }} onPointerLeave={() => { mx.set(0); my.set(0) }}>
      <div className="wrap relative grid md:min-h-[min(720px,calc(100dvh-108px))] md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] md:items-center">
        <div className="relative z-10 pt-4 md:py-16 xl:-mr-10">
          <h1 className="display text-[clamp(41px,6vw,88px)] !leading-[1]">Delicious Food, Delivered to Your Door.</h1>
          <p className="mt-4 max-w-[42ch] md:mt-6 md:text-xl">Hot plates from {restaurants.length} restaurants around Dhaka, packed at the stove and ridden straight to your gate.</p>
          <div className="mt-6 max-w-[620px] md:mt-9"><HeroSearch /></div>
          <div className="mt-6 hidden flex-wrap items-center gap-3 md:flex"><Link to="/offers" className={btn('light')}>See today’s offers</Link><Link to="/restaurants" className="group inline-flex min-h-12 items-center gap-2 px-3 font-bold">Browse restaurants<ArrowRight className="size-5 transition group-hover:translate-x-1" /></Link></div>
        </div>

        <motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100, transformStyle: 'preserve-3d' }} className="relative max-md:-mx-4 max-md:mt-5 max-md:h-[356px] md:h-full md:min-h-[560px]">
          {/* wrap paper under the plate */}
          <div aria-hidden="true" className="land-paper checker absolute top-6 -right-24 size-[380px] rotate-[14deg] bg-cream shadow-lift [--a:var(--color-check)] [--s:20px] md:top-1/2 md:right-auto md:-left-4 md:size-[clamp(440px,46vw,660px)] md:-translate-y-1/2 md:[--s:30px]"></div>
          {/* this flat layer keeps the landing plate from cutting through the paper */}
          <div className="absolute translate-z-[10px] translate-3d top-4 md:translate-z-[34px] -right-16 size-[330px] md:top-1/2 md:right-auto md:left-6 md:size-[clamp(420px,43vw,620px)] md:-translate-y-1/2"><div className="land size-full">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={id} initial={{ opacity: 0, rotate: 100, x: 220, scale: 0.7 }} animate={{ opacity: 1, rotate: 0, x: 0, scale: 1 }} exit={{ opacity: 0, rotate: -70, x: -160, scale: 0.7 }} transition={{ duration: 0.65, ease: [0.2, 0.8, 0.2, 1] }} className="size-full">
                <motion.div style={{ rotate: spin }} className="size-full rounded-full shadow-[0_30px_60px_-15px_rgb(60_20_0/.55)]"><Plate eager shot={shot} size={620} alt={dish.name} className="size-full" /></motion.div>
              </motion.div>
            </AnimatePresence>
          </div></div>
          <span className="streaks" aria-hidden="true">{[18, 31, 44, 57, 70, 80].map((y, k) => <i key={y} style={{ top: `${y}%`, animationDelay: `${0.05 + (k % 3) * 0.07}s`, width: `${70 + (k % 4) * 14}%` }} />)}</span>
          {/* plate picker */}
          <div role="group" aria-label="Pick a plate" className="absolute translate-z-[12px] translate-3d top-1 md:translate-z-[40px] left-4 flex flex-col gap-1 md:top-7 md:right-0 md:left-auto md:flex-row md:gap-2 xl:top-auto xl:right-[-8px] xl:bottom-10 xl:gap-2.5">
            {table.map((t, k) => <button key={t.dish} type="button" aria-label={`Show ${dishById(t.dish).name}`} aria-pressed={k === i} onClick={() => setI(k)} className={cx('rounded-full border-[3px] p-0.5 transition hover:scale-105', k === i ? 'border-ink bg-card' : 'border-white/70')}><Plate eager shot={t.shot} size={64} className="size-8 md:size-12 xl:size-14" /></button>)}
          </div>
          {/* price slip */}
          <div className="land-slip lifted absolute translate-z-[16px] translate-3d md:translate-z-[52px] bottom-5 left-4 w-[218px] md:bottom-[52px] md:left-0 md:w-[270px] lg:left-3 md:-rotate-3">
            <div className="token relative bg-card p-4 [--r:8px] md:p-5">
              <p className="truncate text-sm text-mute">{restById(dish.rest).name}</p>
              <p className="truncate font-bold md:text-lg"><Link to={`/food/${id}`} className="-my-2 inline-block max-w-full truncate py-2 align-bottom hover:text-brand-deep">{dish.name}</Link></p>
              <div className="perf mt-2.5 flex items-center justify-between pt-2.5 md:mt-3 md:pt-3"><Price dish={dish} className="text-xl md:text-2xl" /><AddButton dish={dish} /></div>
            </div>
          </div>
        </motion.div>
      </div>
      <div className="checker hidden h-7 [--a:var(--color-strip)] md:block" aria-hidden="true" />
    </section>
  )
}

/* ---------- Categories: photo tiles on wide screens, round buttons on phones ---------- */
const Categories = () => (
  <section id="menu" className="wrap pt-12 pb-12 md:py-24" aria-label="Food categories">
    <SectionHead title="What are you craving?" />
    <div className="grid grid-cols-4 gap-x-2 gap-y-5 md:gap-4 lg:grid-cols-6">
      {categories.map((c) => (
        <Link key={c.id} to={`/explore?cat=${c.id}`} className="zoom group relative text-center md:aspect-[5/6] md:overflow-hidden md:rounded-card md:bg-night md:text-left md:text-white">
          <span className="block aspect-square overflow-hidden rounded-full md:absolute md:inset-0 md:aspect-auto md:rounded-none"><Photo id={c.photo} alt="" sizes="(min-width:1024px) 210px, 25vw" style={{ objectPosition: c.focus }} className="size-full" /></span>
          <span className="absolute inset-0 hidden bg-linear-to-t from-night/85 to-transparent to-55% md:block" />
          <span className="mt-2 block text-[13px] leading-tight font-semibold md:absolute md:inset-x-4 md:bottom-4 md:mt-0 md:text-base md:font-bold xl:text-lg">{c.name}<span className="hidden text-sm font-normal text-white/80 md:block">{dishes.filter((d) => d.cat === c.id).length} dishes</span></span>
        </Link>
      ))}
      <Link to="/explore" className="group text-center md:relative md:aspect-[5/6] md:rounded-card md:bg-brand md:text-left md:text-coal">
        <span className="grid aspect-square place-items-center rounded-full bg-brand text-coal md:absolute md:inset-x-0 md:top-0 md:h-2/3 md:w-full md:aspect-auto"><Hat className="w-1/2 transition duration-300 group-hover:-rotate-12" /></span>
        <span className="mt-2 block text-[13px] leading-tight font-semibold md:absolute md:inset-x-4 md:bottom-4 md:mt-0 md:text-base md:font-bold xl:text-lg">All food<span className="hidden text-sm font-normal md:block">{dishes.length} dishes</span></span>
      </Link>
    </div>
  </section>
)

/* ---------- Restaurants ---------- */
function PopularRestaurants() {
  const top = [...restaurants].sort((a, b) => b.reviews - a.reviews).slice(0, 6)
  return (
    <section className="bg-card py-12 md:py-24">
      <div className="wrap"><SectionHead title="Popular restaurants" sub="The places your neighbours order from twice a week." to="/restaurants" link="See all" /></div>
      <div className="wrap max-md:!px-0"><ul className="scroll-x gap-4 pb-6 max-md:px-4 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:pb-0 lg:grid-cols-3">
        {top.map((r) => <li key={r.id} className="w-[84vw] max-w-[340px] md:w-auto md:max-w-none [&>article]:bg-paper"><RestaurantCard r={r} /></li>)}
      </ul></div>
    </section>
  )
}

/* ---------- Popular dishes ---------- */
const picks: { id: string; name: string; cats: CategoryId[] }[] = [
  { id: 'all', name: 'Everything', cats: [] }, { id: 'rice', name: 'Rice and noodles', cats: ['biriyani', 'chinese', 'japanese'] }, { id: 'bun', name: 'Burgers and pizza', cats: ['burger', 'pizza'] }, { id: 'fire', name: 'Off the grill', cats: ['grill'] }, { id: 'sweet', name: 'Sweet and cold', cats: ['dessert', 'drink'] },
]
function PopularDishes() {
  const [tab, setTab] = useState(picks[0])
  const best = [...dishes].sort((a, b) => b.sold - a.sold)
  const list = (tab.cats.length ? best.filter((d) => tab.cats.includes(d.cat)) : ['ramen', 'pepperoni', 'butter-chicken', 'pesto-farfalle', 'salmon-bowl', 'chocolate-cake', 'charcoal-seekh', 'chow-mein'].map(dishById)).slice(0, 8)
  return (
    <section className="wrap py-14 md:py-24">
      <SectionHead title="Popular dishes" to="/explore?sort=popular" link="More dishes" />
      <div className="scroll-x -mx-4 -mt-2 mb-6 gap-2 px-4 md:mx-0 md:mb-8 md:px-0" role="group" aria-label="Filter popular dishes">{picks.map((p) => <Chip key={p.id} on={p === tab} onClick={() => setTab(p)}>{p.name}</Chip>)}</div>
      <div key={tab.id} className="page grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
        {list.map((d, i) => <div key={d.id} className={cx(i > 5 && 'max-lg:hidden')}><DishCard dish={d} /></div>)}
      </div>
    </section>
  )
}

/* ---------- Best sellers: a real ranking, so it gets numbers ---------- */
function BestSellers() {
  const top = [...dishes].sort((a, b) => b.sold - a.sold).slice(0, 5)
  const [on, setOn] = useState(0)
  return (
    <section className="on-dark bg-night py-14 text-white md:py-28">
      <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div className="relative hidden overflow-hidden rounded-[32px] lg:block">
          {top.map((d, i) => <Photo key={d.id} id={d.photo} alt="" sizes="600px" className={cx('absolute inset-0 size-full transition duration-700', i === on ? 'scale-100 opacity-100' : 'scale-110 opacity-0')} />)}
          <p className="absolute inset-x-0 bottom-0 bg-linear-to-t from-night/85 to-transparent p-8 pt-24 text-lg">{top[on].about}</p>
        </div>
        <div>
          <h2 className="display text-[32px] md:text-[52px]">Best sellers this month</h2>
          <ol className="mt-6 md:mt-9">
            {top.map((d, i) => (
              <li key={d.id} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} className={cx('relative flex items-center gap-4 border-t border-white/15 py-4 transition duration-300 md:gap-6 md:py-5', i === on ? 'lg:text-white' : 'lg:text-white/60')}>
                <span className={cx('num w-9 text-[30px] transition md:w-14 md:text-[46px]', i === on ? 'text-brand' : 'max-lg:text-brand')}>{i + 1}</span>
                <DishThumb id={d.id} className="size-16 lg:hidden" />
                <div className="min-w-0 flex-1"><h3 className="leading-snug font-bold md:text-[22px]"><Link to={`/food/${d.id}`} className="after:absolute after:inset-0">{d.name}</Link></h3><p className="truncate text-[15px] text-white/65">{d.sold.toLocaleString('en-US')} orders, {restById(d.rest).name}</p></div>
                <span className="num text-lg max-sm:hidden md:text-xl">{taka(d.price)}</span><AddButton dish={d} className="!bg-brand !text-coal" />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ---------- How it works ---------- */
function HowItWorks() {
  const step = (n: number, title: string, text: string, art: ReactNode) => (
    <li><div className="relative h-[250px] overflow-hidden rounded-[28px] bg-cream" aria-hidden="true">{art}</div><h3 className="display mt-6 flex items-baseline gap-3 text-[24px]"><span className="text-brand">{n}</span>{title}</h3><p className="mt-2 max-w-[36ch] text-ink-soft">{text}</p></li>
  )
  return (
    <section id="how" className="wrap py-14 md:py-28">
      <SectionHead title="How it works" />
      <ol className="grid gap-10 md:grid-cols-3 md:gap-6">
        {step(1, 'Pick your plate', 'Browse by craving, restaurant or price, then set the size, heat and extras.', <>
          <Plate shot={plates.greens} size={150} className="!absolute top-7 -left-10 w-36 opacity-60" /><Plate shot={plates.pizza} size={190} className="!absolute top-7 left-1/2 w-48 -translate-x-1/2 shadow-lift" /><Plate shot={plates.salad} size={150} className="!absolute top-7 -right-10 w-36 opacity-60" />
          <span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-solid py-2.5 pr-5 pl-4 font-semibold whitespace-nowrap text-on-solid shadow-lift">+ Add, {taka(580)}</span></>)}
        {step(2, 'The kitchen gets your token', 'Your order prints as a numbered slip, so you always know what is cooking.', <>
          <div className="checker absolute inset-x-0 bottom-0 h-20 [--a:var(--color-check-soft)]" /><div className="lifted absolute top-8 left-1/2 w-56 -translate-x-1/2 rotate-2"><div className="token bg-card px-5 [--cut:78px] [--r:8px]"><div className="flex h-[78px] items-center justify-between"><span className="num text-[38px]">147</span><span className="text-right text-sm font-bold text-leaf-ink">On the stove</span></div><div className="perf space-y-1 pt-3 pb-4 text-sm"><p className="flex justify-between"><span>2 × Kacchi biriyani</span><b>{taka(840)}</b></p><p className="flex justify-between"><span>1 × Seekh platter</span><b>{taka(390)}</b></p></div></div></div></>)}
        {step(3, 'Follow it to your door', 'Watch the rider on the map and be at the gate when the food is.', <><MapArt className="absolute inset-0 size-full scale-125" /></>)}
      </ol>
    </section>
  )
}

/* ---------- Why ---------- */
const reasons = [
  ['Mix restaurants in one cart', 'Kacchi for you, ramen for your sister, one checkout and one delivery fee.'],
  ['The full price, before you pay', 'Food, delivery and VAT are printed line by line from the first item.'],
  ['Cooked the way you eat', 'Choose the heat, the size and the extras on every single dish.'],
  ['No guessing where dinner is', 'Your token number follows the order from the stove to your gate.'],
]
const Why = () => (
  <section className="bg-cream py-14 md:py-28">
    <div className="wrap grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
      <Reveal className="relative pb-14 md:pb-20">
        <Photo id={shots.rider} alt="A delivery rider crossing the city at night" sizes="(min-width:1024px) 640px, 100vw" className="aspect-[5/4] w-[88%] rounded-[32px] object-[50%_62%]" />
        <Photo id={shots.friends} alt="Friends cooking and talking in a kitchen" sizes="340px" className="absolute right-0 bottom-0 aspect-square w-[46%] rounded-[28px] ring-8 ring-cream" />
      </Reveal>
      <div>
        <h2 className="display text-[32px] md:text-[50px]">Why choose FOODZY</h2>
        <dl className="mt-6 md:mt-8">{reasons.map(([t, s]) => <div key={t} className="border-t border-ink/12 py-5"><dt className="text-lg font-bold md:text-xl">{t}</dt><dd className="mt-1 max-w-[46ch] text-ink-soft">{s}</dd></div>)}</dl>
      </div>
    </div>
  </section>
)

/* ---------- Testimonials ---------- */
function Testimonials() {
  const [i, setI] = useState(0)
  const r = sampleReviews[i], d = dishById(r.dish), rest = restById(d.rest)
  const turn = (n: number) => setI((i + n + sampleReviews.length) % sampleReviews.length)
  return (
    <section className="wrap py-14 md:py-28" aria-label="Customer testimonials">
      <div className="grid overflow-hidden rounded-[32px] bg-card shadow-card md:grid-cols-[1fr_1.35fr]">
        <div className="relative aspect-[4/3] overflow-hidden md:aspect-auto md:min-h-[480px]"><AnimatePresence initial={false}><motion.div key={d.id} initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="absolute inset-0"><Photo id={d.photo} alt={d.name} sizes="(min-width:768px) 540px, 100vw" className="size-full" /></motion.div></AnimatePresence></div>
        <div className="flex flex-col p-6 md:p-12">
          <h2 className="text-lg font-bold">Said over the last bite</h2>
          <figure key={i} className="page my-auto py-8" aria-live="polite">
            <Rating value={r.rating} />
            <blockquote className="display mt-4 text-[25px] !leading-[1.22] md:text-[36px]">“{r.text}”</blockquote>
            <figcaption className="mt-6 flex items-center gap-3"><Mark r={rest} className="size-12 text-base" /><span><span className="block font-semibold">{d.name}</span><span className="text-[15px] text-mute">{rest.name}, delivered to {r.area}</span></span></figcaption>
          </figure>
          <div className="flex items-center justify-between gap-4 border-t border-line pt-5"><p className="max-w-[34ch] text-sm text-mute">Sample quotes that show the layout. They are not real customer reviews.</p><div className="flex gap-2"><IconButton label="Previous quote" onClick={() => turn(-1)} className="!size-12 border-[1.5px] border-line"><ArrowLeft className="size-5" /></IconButton><IconButton label="Next quote" onClick={() => turn(1)} className="!size-12 !bg-solid !text-on-solid hover:!bg-solid-hover"><ArrowRight className="size-5" /></IconButton></div></div>
        </div>
      </div>
    </section>
  )
}

/* ---------- App ---------- */
function AppPromo() {
  const [open, setOpen] = useState(false)
  return (
    <section className="wrap pb-14 md:pb-28">
      <div className="relative overflow-hidden rounded-[32px] bg-brand">
        <div aria-hidden="true" className="checker absolute -right-20 -bottom-40 size-[620px] rotate-12 [--a:#ff8152] [--s:44px]" />
        <div className="relative grid lg:min-h-[560px] lg:grid-cols-2">
          <div className="p-7 pt-10 md:p-14 lg:my-auto"><h2 className="display text-[36px] md:text-[60px]">Dinner lives on your home screen.</h2><p className="mt-4 max-w-[38ch] md:mt-5 md:text-xl">Put FOODZY next to your other apps. It opens full screen, no store and no download.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Button kind="dark" className="min-h-14" onClick={() => setOpen(true)}><Smartphone className="size-5" />Add it to my phone</Button></div></div>
          <div className="relative h-[380px] md:h-[430px] lg:h-auto"><PhoneTrack className="absolute top-14 max-sm:hidden sm:left-[50%] lg:top-24 lg:left-[50%]" /><PhoneHome className="absolute top-0 left-1/2 max-sm:-translate-x-1/2 sm:left-[8%] md:left-[14%] lg:top-14 lg:left-[2%]" /></div>
        </div>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Add FOODZY to your phone">
        <p className="text-ink-soft">Open foodzy-bd.vercel.app on your phone first, then:</p>
        <dl className="mt-4 divide-y divide-line border-y border-line">
          <div className="flex gap-4 py-5"><span className="grid size-12 shrink-0 place-items-center rounded-ctl bg-cream"><EllipsisVertical className="size-5" /></span><div><dt className="font-bold">Android, in Chrome</dt><dd className="text-ink-soft">Tap the menu, then “Add to Home screen”.</dd></div></div>
          <div className="flex gap-4 py-5"><span className="grid size-12 shrink-0 place-items-center rounded-ctl bg-cream"><Share className="size-5" /></span><div><dt className="font-bold">iPhone, in Safari</dt><dd className="text-ink-soft">Tap Share, then “Add to Home Screen”.</dd></div></div>
        </dl>
        <Button className="mt-6 w-full" onClick={() => setOpen(false)}>Got it</Button>
      </Sheet>
    </section>
  )
}

const OffersBlock = () => (
  <section className="wrap py-14 md:py-24"><SectionHead title="Special offers" sub="Tap a code to put it on your next order." to="/offers" link="All offers" /><Promos /></section>
)

export default function Home() {
  return <><Hero /><Flight /><Categories /><PopularRestaurants /><OffersBlock /><BestSellers /><PopularDishes /><Why /><HowItWorks /><Testimonials /><AppPromo /></>
}
