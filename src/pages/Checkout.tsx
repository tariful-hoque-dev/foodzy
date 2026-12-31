import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Banknote, CreditCard, House, MapPin, Smartphone, Wallet } from 'lucide-react'
import { dishById, shots, taka } from '../data'
import { useStore } from '../lib/store'
import { DishThumb } from '../components/cards'
import { Receipt, Steps } from '../components/receipt'
import { LocationSheet, StickyBar } from '../components/shell'
import { arrows, btn, Button, Chip, cx, Field, isEmail, isPhone, Photo, Sheet, Tick } from '../components/ui'

const Block = ({ title, side, children }: { title: string; side?: ReactNode; children: ReactNode }) => (
  <section className="mb-4 rounded-[28px] bg-card p-5 shadow-card md:mb-5 md:p-8"><div className="mb-4 flex items-center justify-between gap-4"><h2 className="display text-[22px] md:text-[25px]">{title}</h2>{side}</div>{children}</section>
)
const methods = [
  { id: 'cash', icon: Banknote, name: 'Cash on delivery', note: 'Keep some change ready' },
  { id: 'mobile', icon: Smartphone, name: 'Mobile wallet', note: 'Approve it on your phone' },
  { id: 'card', icon: CreditCard, name: 'Debit or credit card', note: 'All major cards' },
  { id: 'credit', icon: Wallet, name: 'FOODZY balance', note: '৳240 available' },
]

export default function Checkout() {
  const { lines, place, totals, say, me, placeOrder, emptyCart } = useStore()
  const go = useNavigate()
  const [loc, setLoc] = useState(false)
  const [pay, setPay] = useState('cash')
  const [when, setWhen] = useState('now')
  const [notes, setNotes] = useState<string[]>(['Call at the gate'])
  const [done, setDone] = useState(false)
  // the page behind the confirmation stays as it was; the cart empties on the way out
  const sent = useRef(false)
  useEffect(() => () => { if (sent.current) emptyCart() }, [emptyCart])
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const extra = String(new FormData(e.currentTarget).get('note') ?? '').trim(); placeOrder(extra ? [...notes, extra] : notes); sent.current = true; setDone(true) }
  if (!lines.length) return <Navigate to="/cart" replace />
  return (
    <div className="wrap pt-5 pb-32 md:pt-12 md:pb-24">
      <Steps at={1} />
      <h1 className="display max-md:sr-only md:mb-9 md:text-[47px]">Checkout</h1>
      <div className="grid gap-4 lg:grid-cols-[1fr_400px] lg:gap-10">
        <form id="order" onSubmit={submit}>
          <Block title="Where to?" side={<button type="button" onClick={() => setLoc(true)} className="min-h-11 font-semibold"><span className="border-b-2 border-brand hover:border-ink">Change</span></button>}>
            <div className="flex items-center gap-4 rounded-card bg-cream p-4 md:p-5"><span className="grid size-13 shrink-0 place-items-center rounded-ctl bg-brand">{place.id === 'home' ? <House className="size-6" /> : <MapPin className="size-6" />}</span><div><p className="text-lg font-semibold">{place.label}</p><p className="text-ink-soft">{place.line}</p><p className="text-sm text-ink-soft">{place.note}</p></div></div>
            <div role="radiogroup" onKeyDown={arrows} aria-label="Delivery time" className="mt-3 grid grid-cols-2 gap-2 md:gap-3">
              {[['now', 'As soon as it is ready', '30–40 min'], ['later', 'Schedule for tonight', '8:30–9:00 PM']].map(([id, t, s]) => <button key={id} type="button" role="radio" tabIndex={when === id ? 0 : -1} aria-checked={when === id} onClick={() => setWhen(id)} className={cx('rounded-ctl border-2 p-4 text-left transition max-[359px]:px-2.5', when === id ? 'border-brand bg-cream' : 'border-line bg-card hover:border-edge')}><span className="num block text-[15px] leading-tight whitespace-nowrap sm:text-[18px]">{s}</span><span className="text-[15px] text-ink-soft">{t}</span></button>)}
            </div>
          </Block>
          <Block title="Who is eating?"><div className="grid gap-4 md:grid-cols-2"><Field label="Full name" required defaultValue={me.name} autoComplete="name" /><Field label="Phone" type="tel" required check={isPhone} defaultValue={me.phone} autoComplete="tel" /><Field label="Email for the receipt" type="email" check={isEmail} defaultValue={me.email} autoComplete="email" className="md:col-span-2" /></div></Block>
          <Block title="Note for the rider">
            <div className="flex flex-wrap gap-2">{['Call at the gate', 'Leave at the door', 'Do not ring the bell', 'Bring change'].map((n) => <Chip key={n} on={notes.includes(n)} onClick={() => setNotes((x) => (x.includes(n) ? x.filter((y) => y !== n) : [...x, n]))}>{n}</Chip>)}</div>
            <label htmlFor="note" className="sr-only">Delivery instructions</label><textarea id="note" name="note" maxLength={200} rows={3} placeholder="Green gate, fourth floor. The lift is slow, sorry." className="field mt-3 resize-none" />
          </Block>
          <Block title="How will you pay?">
            <div role="radiogroup" onKeyDown={arrows} aria-label="Payment method" className="overflow-hidden rounded-card border-[1.5px] border-line bg-card">
              {methods.map((m) => { const on = pay === m.id; return (
                <div key={m.id} className="border-b border-line last:border-0">
                  <button type="button" role="radio" tabIndex={on ? 0 : -1} aria-checked={on} onClick={() => setPay(m.id)} className={cx('flex w-full items-center gap-4 p-4 text-left transition', on ? 'bg-cream' : 'hover:bg-paper')}><m.icon className="size-6 shrink-0" strokeWidth={1.8} /><span className="flex-1"><span className="block font-semibold">{m.name}</span><span className="text-sm text-ink-soft">{m.note}</span></span><Tick on={on} round /></button>
                  {m.id === 'card' && <div className={cx('grid transition-[grid-template-rows] duration-300', on ? 'grid-rows-[1fr]' : 'invisible grid-rows-[0fr]')}><div className="overflow-hidden bg-cream"><div className="grid grid-cols-2 gap-3 px-4 pb-5"><Field label="Card number" placeholder="0000 0000 0000 0000" inputMode="numeric" autoComplete="off" className="col-span-2" /><Field label="Expiry" placeholder="MM / YY" autoComplete="off" /><Field label="Security code" placeholder="3 digits" autoComplete="off" /><p className="col-span-2 text-sm text-ink-soft">Design only. Please do not enter a real card.</p></div></div></div>}
                </div>) })}
            </div>
          </Block>
        </form>
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Receipt title="Order summary" foot={<><Button type="submit" form="order" className="min-h-14 w-full text-[17px] max-md:!hidden">Place order</Button><p className="text-center text-sm text-mute md:mt-3">You can cancel free until the kitchen starts.</p></>}>
            <ul className="space-y-3">{lines.map((l) => <li key={l.key} className="flex items-center gap-3"><DishThumb id={l.dish} className="size-13" /><span className="min-w-0 flex-1 text-[15px] leading-tight"><span className="block truncate font-semibold">{dishById(l.dish).name}</span><span className="text-mute">Qty {l.qty}</span></span><span className="num text-lg">{taka(l.unit * l.qty)}</span></li>)}</ul>
          </Receipt>
        </aside>
      </div>
      <StickyBar><button type="submit" form="order" className={btn('primary', 'min-h-[54px] w-full !justify-between')}><span>Place order</span><span className="num text-xl">{taka(totals.total)}</span></button></StickyBar>
      <LocationSheet open={loc} onClose={() => setLoc(false)} />
      <Sheet open={done} onClose={() => go('/track')} title="The kitchen has it">
        <Photo id={shots.kitchen} alt="A cook tossing a flaming pan" sizes="560px" className="h-48 w-full rounded-card object-[50%_30%]" />
        <div className="mt-5 flex items-center gap-5"><p><span className="block text-sm text-mute">Token</span><span className="num text-[50px] leading-none">147</span></p><p className="border-l-2 border-dashed border-line pl-5 text-ink-soft">{when === 'now' ? 'Expect a knock in 30 to 40 minutes.' : 'Your rider will arrive between 8:30 and 9:00 PM.'} We will tell you when the lid comes off.</p></div>
        <div className="mt-6 grid gap-2 sm:grid-cols-2"><Button onClick={() => go('/track')}>Track this order</Button><Link to="/" onClick={() => say('Order 147 is cooking')} className={btn('line')}>Back to home</Link></div>
      </Sheet>
    </div>
  )
}
