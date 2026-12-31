import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Clock, Copy, Quote } from 'lucide-react'
import { categories, dishById, dishes, offers, restaurants, restById, reviews, shots, taka } from '../data'
import { useStore } from '../lib/store'
import { Deal, DishCard, Facts } from '../components/cards'
import { SearchBox } from '../components/shell'
import { btn, cx, Photo, Rating, SectionHead } from '../components/ui'

/** The live kitchen slip that hangs over the hero photo */
const HeroToken = () => (
  <div className="lifted w-[290px] -rotate-3">
    <div className="token bg-white px-6 [--cut:96px]">
      <div className="flex h-24 items-center justify-between"><div><p className="text-sm text-mute">Token</p><p className="num text-[44px] leading-none">147</p></div><p className="text-right text-[15px] font-semibold text-leaf-deep">On the stove<br /><span className="font-normal text-mute">Old Dhaka</span></p></div>
      <div className="perf pt-4 pb-5 text-[15px]"><p className="flex justify-between"><span>2 × Kacchi biryani</span><span className="num">৳840</span></p><p className="mt-1 flex justify-between"><span>2 × Borhani</span><span className="num">৳120</span></p>
        <p className="mt-4 flex items-center gap-2 font-semibold"><Clock className="size-4 text-brand" />At your door in 34 min</p></div>
    </div>
  </div>
)

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="wrap relative md:grid md:min-h-[min(680px,calc(100dvh-76px))] md:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] md:gap-10">
        <div className="relative z-10 pt-3 pb-6 md:flex md:flex-col md:justify-center md:py-14">
          <h1 className="display text-[clamp(42px,6.1vw,88px)] leading-[.94]">The lid is still on. Dinner is close.</h1>
          <p className="mt-4 max-w-[40ch] text-ink-soft md:mt-6 md:text-lg">Hot food from {restaurants.length} Dhaka kitchens, packed at the stove and ridden straight to your gate.</p>
          <SearchBox big className="mt-6 md:mt-8 lg:-mr-28" />
          <p className="mt-5 hidden flex-wrap gap-x-5 gap-y-1 text-[15px] md:flex"><span className="text-mute">Tonight people want</span>{['Tehari', 'Ramen', 'Singara'].map((q) => <Link key={q} to={`/explore?q=${q}`} className="border-b-2 border-brand font-semibold hover:border-ink">{q}</Link>)}</p>
        </div>
        <div className="relative max-md:-mx-4 max-md:h-[300px]">
          <div className="absolute inset-0 overflow-hidden md:right-[calc(-1*max(48px,(100vw-1320px)/2+48px))] md:rounded-bl-[56px]"><Photo eager id={shots.hero} alt="Saffron rice in a clay pot on red cloth, with a bowl of raita" sizes="(min-width:768px) 58vw, 100vw" className="size-full object-[30%_50%] md:object-[22%_50%]" /></div>
          <div className="absolute right-0 bottom-10 hidden lg:block"><HeroToken /></div>
          <Link to="/track" className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-ctl bg-white p-3 pr-4 shadow-lift md:hidden"><span className="num grid size-11 place-items-center rounded-xl bg-brand text-xl"><span className="translate-y-px">147</span></span><span className="flex-1 text-[15px] leading-tight"><span className="block font-semibold">Your kacchi is on the way</span><span className="text-mute">About 18 min to your gate</span></span><ArrowRight className="size-5" /></Link>
        </div>
      </div>
    </section>
  )
}

const Categories = () => (
  <section className="py-12 md:py-20" aria-label="Food categories">
    <div className="wrap"><SectionHead title="What are you craving?" to="/explore" link="See all food" /></div>
    <div className="wrap max-xl:!px-0"><div className="scroll-x gap-3 pb-2 max-xl:px-[clamp(16px,4vw,48px)] md:gap-4 xl:grid xl:grid-cols-9">
      {categories.map((c) => (
        <Link key={c.id} to={`/explore?cat=${c.id}`} className="group zoom flex w-[112px] flex-col items-center rounded-full bg-[#ffeeda] px-2 pt-2 pb-7 text-center transition duration-300 hover:bg-brand md:w-[124px] xl:w-auto">
          <span className="aspect-square w-full overflow-hidden rounded-full"><Photo id={c.photo} alt="" sizes="124px" className="size-full rounded-full" /></span>
          <span className="mt-4 grid min-h-11 place-items-center px-1 text-[15px] leading-tight font-semibold">{c.name}</span>
        </Link>
      ))}
    </div></div>
  </section>
)

function Featured() {
  const [lead, ...rest] = [restaurants[0], restaurants[4], restaurants[1], restaurants[2], restaurants[7]]
  return (
    <section className="wrap pb-14 md:pb-24">
      <SectionHead title="Kitchens we keep going back to" to="/restaurants" link="All kitchens" />
      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:gap-6">
        <article className="on-dark zoom relative flex min-h-[400px] items-end overflow-hidden rounded-[24px] text-white lg:min-h-0">
          <Photo id={lead.cover} alt="" sizes="(min-width:1024px) 740px, 100vw" className="absolute inset-0 size-full" />
          <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/45 via-40% to-transparent to-75%" />
          <Deal className="absolute top-5 left-5">{lead.deal!}</Deal>
          <div className="relative p-6 md:p-9"><h3 className="display text-[40px] md:text-[56px]"><Link to={`/restaurants/${lead.id}`} className="after:absolute after:inset-[-400px_-900px_0_0]">{lead.name}</Link></h3><p className="mt-2 mb-4 max-w-[46ch] text-white/85">{lead.about}</p><Facts r={lead} light /></div>
        </article>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {rest.map((r) => (
            <li key={r.id} className="zoom relative flex items-center gap-4 rounded-card bg-white p-3 shadow-card transition hover:shadow-lift">
              <div className="h-24 w-28 shrink-0 overflow-hidden rounded-ctl md:h-[108px] md:w-36"><Photo id={r.cover} alt="" sizes="150px" className="size-full" /></div>
              <div className="min-w-0 flex-1 pr-1"><div className="flex items-center justify-between gap-2"><h3 className="display translate-y-px truncate text-[23px]"><Link to={`/restaurants/${r.id}`} className="after:absolute after:inset-0 after:rounded-card">{r.name}</Link></h3><Rating value={r.rating} /></div><p className="mb-1.5 truncate text-[15px] text-mute">{r.cuisines.join(', ')} in {r.area}</p><Facts r={r} /></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Offers() {
  const { say, applyPromo } = useStore()
  const [taken, setTaken] = useState('')
  const tone = { white: 'bg-white', ink: 'bg-ink text-white', green: 'bg-[#14704a] text-white' }
  return (
    <section id="offers" className="overflow-hidden bg-brand py-14 md:py-20">
      <div className="wrap"><h2 className="display text-[32px] md:text-[44px]">Tear one off</h2><p className="mt-2 mb-7 max-w-[48ch] md:mb-9">Three tokens on the counter today. Take one to checkout.</p></div>
      <div className="wrap max-md:!px-0"><ul className="scroll-x gap-4 max-md:px-4 md:grid md:grid-cols-3 md:gap-5">
        {offers.map((o) => (
          <li key={o.code} className={cx('token flex w-[290px] flex-col [--cut:calc(100%-84px)] md:w-auto', tone[o.tone])}>
            <div className="flex-1 px-6 pt-7 pb-6"><p className="num text-[72px] leading-[.85] font-extrabold md:text-[88px]">{o.big}</p><p className="mt-3 text-lg leading-snug font-semibold">{o.text}</p><p className={cx('mt-1 text-[15px]', o.tone === 'white' ? 'text-ink-soft' : 'text-white/80')}>{o.note}</p></div>
            <div className={cx('mx-6 flex h-[84px] items-center justify-between border-t-2 border-dashed', o.tone === 'white' ? 'border-ink/20' : 'on-dark border-white/30')}>
              <span className="num text-xl tracking-wide">{o.code}</span>
              <button type="button" onClick={() => { setTaken(o.code); applyPromo(o.code); say(`${o.code} is ready for checkout`) }} className={cx('inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold transition active:scale-95', o.tone === 'white' ? 'bg-ink text-white hover:bg-[#36373b]' : 'bg-white text-ink hover:bg-cream')}>{taken === o.code ? <><Check className="size-4" />Taken</> : <><Copy className="size-4" />Take it</>}</button>
            </div>
          </li>
        ))}
      </ul></div>
    </section>
  )
}

const Popular = () => (
  <section className="wrap py-14 md:py-24">
    <SectionHead title="Leaving the kitchen fastest" sub="The dishes Dhaka reordered most this week." to="/explore?sort=popular" link="More dishes" />
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
      {['beef-tehari', 'pepperoni', 'ramen', 'singara', 'classic-smash', 'chocolate-cake', 'chicken-tikka', 'mango-cooler'].map((id, i) => <div key={id} className={cx('grid', i > 5 && 'max-lg:hidden')}><DishCard dish={dishById(id)} /></div>)}
    </div>
  </section>
)

const Night = () => (
  <section className="on-dark relative overflow-hidden bg-ink text-white">
    <Photo id={shots.rider} alt="A delivery rider crossing the city at night" sizes="(min-width:768px) 100vw, 160vw" className="absolute inset-x-0 top-0 h-[330px] w-full object-[52%_62%] md:h-full md:object-[50%_60%]" />
    <div className="absolute inset-0 bg-linear-to-t from-ink from-48% to-transparent to-72% md:to-transparent md:bg-linear-to-r md:from-ink md:from-10% md:to-transparent md:to-70%" />
    <div className="wrap relative flex min-h-[600px] flex-col justify-end py-12 md:min-h-[480px] md:justify-center">
      <h2 className="display max-w-[11ch] text-[48px] md:text-[76px]">Hungry at 2&nbsp;AM? Same.</h2>
      <p className="mt-4 max-w-[40ch] text-lg text-white/85">Double Stack and Kacha Lonka keep the fire going long after everyone else has gone home.</p>
      <Link to="/restaurants?show=late" className={btn('primary', 'mt-7 self-start')}>See who is open late<ArrowRight className="size-5" /></Link>
    </div>
  </section>
)

function Reviews() {
  const [main, ...rest] = reviews
  const by = (r: (typeof reviews)[number]) => <p className="text-[15px]"><span className="font-semibold">{r.name}</span><span className="text-mute">, {r.area}. Ordered {dishById(r.dish).name.toLowerCase()}</span></p>
  return (
    <section className="bg-cream py-14 md:py-24">
      <div className="wrap">
        <SectionHead title="Said over the last bite" />
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr] lg:gap-6">
          <figure className="grid overflow-hidden rounded-[24px] bg-white sm:grid-cols-[.8fr_1fr]">
            <Photo id={shots.handi} alt="A clay handi with its lid leaning against it" sizes="(min-width:640px) 380px, 100vw" className="h-56 w-full sm:h-full" />
            <div className="flex flex-col justify-between gap-8 p-6 md:p-9"><Quote className="size-9 fill-brand text-brand" aria-hidden="true" /><blockquote className="display text-[29px] leading-[1.08] md:text-[37px]">{main.text}</blockquote><figcaption>{by(main)}</figcaption></div>
          </figure>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6">
            {rest.map((r) => <figure key={r.name} className="flex gap-4 rounded-[24px] bg-white p-6"><Photo id={dishById(r.dish).photo} alt="" sizes="72px" className="size-18 shrink-0 rounded-full" /><div className="flex flex-col justify-between gap-4"><blockquote className="text-lg leading-snug font-medium">{r.text}</blockquote><figcaption>{by(r)}</figcaption></div></figure>)}
          </div>
        </div>
      </div>
    </section>
  )
}

const Under = () => {
  const cheap = dishes.filter((d) => d.price < 200)
  return (
    <section className="wrap py-14 md:py-24">
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-14">
        <div><h2 className="display text-[32px] md:text-[44px]">Small money, big plate</h2><p className="mt-3 max-w-[42ch] text-ink-soft">Everything here is under {taka(200)}. Good for the last week of the month.</p><Link to="/explore?max=200" className={btn('dark', 'mt-6')}>See the full list</Link></div>
        <ul className="divide-y divide-line border-y border-line">
          {cheap.map((x) => <li key={x.id} className="group relative flex items-center gap-4 py-4"><Photo id={x.photo} alt="" sizes="80px" className="size-20 rounded-full transition group-hover:rotate-6" /><div className="min-w-0 flex-1"><h3 className="text-lg font-semibold"><Link to={`/food/${x.id}`} className="after:absolute after:inset-0">{x.name}</Link></h3><p className="truncate text-[15px] text-mute">{x.blurb}, {restById(x.rest).name}</p></div><span className="num text-[28px] md:text-[36px]">{taka(x.price)}</span></li>)}
        </ul>
      </div>
    </section>
  )
}

export default function Home() {
  return <><Hero /><Categories /><Featured /><Offers /><Popular /><Night /><Under /><Reviews /></>
}
