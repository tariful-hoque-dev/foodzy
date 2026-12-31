import { Link } from 'react-router-dom'
import { Bike, Check, ChefHat, House, MessageCircle, Phone, ReceiptText, Star } from 'lucide-react'
import { dishById, places, restById, taka } from '../data'
import { useStore } from '../lib/store'
import { MapArt } from '../components/map'
import { DishThumb } from '../components/cards'
import { btn, cx, IconButton } from '../components/ui'

const steps = (kitchen: string, own: boolean) => [
  { icon: ReceiptText, t: 'Restaurant took your token', s: `${kitchen} said yes in 40 seconds`, at: '7:42 PM' },
  { icon: ChefHat, t: 'Lid came off the pot', s: own ? 'Packed hot and sealed' : 'Packed hot, borhani on the side', at: '8:01 PM' },
  { icon: Bike, t: 'Rider is on the way', s: 'Turning off the main road', at: '8:09 PM' },
  { icon: House, t: 'At your gate', s: 'Have your token number ready', at: 'About 8:27' },
]
const now = 2
const sample = [{ dish: 'kacchi-biryani', qty: 2 }, { dish: 'clay-pot-pulao', qty: 1 }]

export default function Track() {
  const { say, order } = useStore()
  const bag = order?.lines ?? sample, to = order?.place ?? places[0], notes = order?.notes ?? ['Call at the gate']
  const total = order?.total ?? sample.reduce((n, o) => n + dishById(o.dish).price * o.qty, 0)
  const kitchens = [...new Set(bag.map((o) => restById(dishById(o.dish).rest).name))]
  const list = steps(kitchens.length > 1 ? `${kitchens[0]} and ${kitchens.length - 1} more` : kitchens[0], !!order)
  return (
    <div className="md:pb-20">
      <div className="lg:mx-auto lg:grid lg:max-w-[1360px] lg:px-[min(4vw,48px)] lg:grid-cols-[1.25fr_1fr] lg:gap-10 lg:pt-8">
        <div className="lg:sticky lg:top-[108px] lg:self-start">
          <div className="relative h-[42dvh] min-h-[300px] overflow-hidden lg:h-[calc(100dvh-148px)] lg:min-h-[560px] lg:rounded-[28px]">
            <MapArt className="size-full" />
            <p className="absolute top-3 left-3 rounded-lg bg-card px-3 py-1.5 text-sm font-medium text-ink-soft lg:top-5 lg:left-5">Map placeholder</p>
            <div className="lifted absolute bottom-6 left-6 hidden lg:block"><div className="token flex bg-card [--cut:50%]"><div className="py-5 pr-6 pl-8"><p className="text-sm text-mute">Distance left</p><p className="num text-[29px] leading-none">1.8 km</p></div><div className="my-4 border-l-2 border-dashed border-line py-1 pr-8 pl-6"><p className="text-sm text-mute">Arriving around</p><p className="num text-[29px] leading-none">8:27 PM</p></div></div></div>
          </div>
        </div>
        <div className="relative rounded-t-[28px] bg-paper px-4 pt-6 pb-28 max-lg:-mt-7 md:px-[4vw] md:pb-10 lg:px-0 lg:pt-0">
          <div className="flex items-end justify-between gap-4"><div><p className="font-semibold text-leaf-ink">On the way</p><h1 className="display mt-1"><span className="block text-[60px] leading-[.85] md:text-[87px]">18 min</span></h1><p className="mt-3 text-ink-soft md:text-lg">until dinner is at your gate</p></div><div className="pb-1 text-right"><p className="text-sm text-mute">Token</p><p className="num text-[34px] leading-none">147</p></div></div>
          <div className="mt-5 grid grid-cols-4 gap-1.5" role="progressbar" aria-label="Order progress" aria-valuemin={0} aria-valuemax={4} aria-valuenow={3}>{list.map((s, i) => <span key={s.t} className={cx('h-2 rounded-full', i < now ? 'bg-leaf' : i === now ? 'bg-brand' : 'bg-line')} />)}</div>

          <div className="mt-7 flex items-center gap-3 rounded-card bg-cream p-3 sm:gap-4 sm:p-4"><span className="num grid size-14 max-[359px]:hidden shrink-0 place-items-center rounded-full bg-solid text-xl text-on-solid"><span className="">RH</span></span><div className="min-w-0 flex-1"><p className="font-semibold md:text-lg">Rakib Hasan</p><p className="flex items-center gap-1 text-[15px] whitespace-nowrap text-ink-soft"><Star className="size-4 fill-sun text-sun" />4.9, red scooter</p></div><IconButton label="Message rider" onClick={() => say('Message, design only')} className="!size-12"><MessageCircle className="size-5" /></IconButton><IconButton label="Call rider" onClick={() => say('Call, design only')} className="!size-12 !bg-brand !text-coal hover:!bg-brand-hover"><Phone className="size-5" /></IconButton></div>

          <h2 className="display mt-9 mb-5 text-[24px]">So far</h2>
          <ol>{list.map((s, i) => { const done = i < now, on = i === now; return (
            <li key={s.t} aria-current={on ? 'step' : undefined} className="relative flex gap-4 pb-7 last:pb-0">{i < 3 && <span aria-hidden="true" className={cx('absolute top-11 bottom-0 left-[21px] w-[3px]', done ? 'bg-leaf' : 'bg-line')} />}
              <span className={cx('relative grid size-11 shrink-0 place-items-center rounded-full', done ? 'bg-leaf text-white' : on ? 'bg-brand ring-6 ring-brand/20' : 'border-2 border-line bg-card text-mute')}>{done ? <Check className="size-5" strokeWidth={3} /> : <s.icon className="size-5" />}</span>
              <div className="flex-1 pt-0.5"><div className="flex items-baseline justify-between gap-3"><h3 className={cx('font-semibold', on && 'text-lg', i > now && 'text-ink-soft')}>{s.t}</h3><span className="num shrink-0 text-[17px] text-ink-soft">{s.at}</span></div><p className="text-[15px] text-mute">{s.s}</p></div></li>) })}</ol>

          <div className="mt-9 grid gap-4 sm:grid-cols-2">
            <section className="rounded-card bg-card p-5 shadow-card"><h2 className="font-semibold">Delivering to</h2><p className="mt-2 text-ink-soft">{to.line}</p><p className="mt-1 text-[15px] text-mute">{to.note}</p><p className="mt-3 border-t border-line pt-3 text-[15px] break-words text-ink-soft">{notes.length ? `Note: ${notes.join(', ')}` : 'No note for the rider'}</p></section>
            <section className="rounded-card bg-card p-5 shadow-card"><div className="flex items-baseline justify-between"><h2 className="font-semibold">In the bag</h2><span className="num text-xl">{taka(total)}</span></div><ul className="mt-3 space-y-2.5">{bag.map((o, i) => <li key={i} className="flex items-center gap-3 text-[15px]"><DishThumb id={o.dish} className="size-11" /><span className="min-w-0 leading-tight">{o.qty} × {dishById(o.dish).name}</span></li>)}</ul></section>
          </div>
          <Link to="/explore" className={btn('line', 'mt-6 w-full')}>Still hungry? Keep browsing</Link>
        </div>
      </div>
    </div>
  )
}
