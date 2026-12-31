import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Plus, TicketPercent, X } from 'lucide-react'
import { dishById, dishes, offers, restById, taka } from '../data'
import { useStore } from '../lib/store'
import { DishThumb, Mark } from '../components/cards'
import { Receipt, Steps } from '../components/receipt'
import { StickyBar } from '../components/shell'
import { btn, cx, Empty, Photo, Stepper } from '../components/ui'

export function Promo() {
  const { promo, applyPromo, clearPromo, say } = useStore()
  const [bad, setBad] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const code = String(new FormData(e.currentTarget).get('code')).trim().toUpperCase(); if (applyPromo(code)) return say('Promo applied'); setBad(!code ? 'Type a code first.' : offers.some((o) => o.code === code) ? `${code} is a sample offer. Only FOODZY20 changes the total in this preview.` : 'That code does not work. Check the spelling and try again.') }
  if (promo) return <div className="flex items-center gap-3 rounded-full bg-leaf-soft py-1.5 pr-1.5 pl-4 font-semibold text-leaf-ink"><TicketPercent className="size-5" /><span className="flex-1">{promo} applied</span><button type="button" aria-label="Remove promo code" onClick={clearPromo} className="grid size-11 place-items-center rounded-full hover:bg-card"><X className="size-5" /></button></div>
  return (
    <form onSubmit={submit}>
      <label htmlFor="promo" className="mb-1.5 block text-[15px] font-semibold">Promo code</label>
      <div className="flex gap-2"><input id="promo" name="code" autoComplete="off" placeholder="Try FOODZY20" aria-invalid={!!bad} aria-describedby="promo-note" onChange={() => setBad('')} className={cx('field uppercase placeholder:normal-case', bad && '!border-alert')} /><button className={btn('dark', '!px-5')}>Apply</button></div>
      <p id="promo-note" role="alert" className="text-sm text-alert">{bad && <span className="mt-1.5 block">{bad}</span>}</p>
    </form>
  )
}

export default function Cart() {
  const { lines, setQty, totals, add } = useStore()
  if (!lines.length)
    return (
      <div className="wrap py-6 md:py-14"><h1 className="sr-only">Your cart</h1><Empty title="Your plate is empty" text="Nothing on the stove yet. The tehari is a good place to start."><Link to="/explore" className={btn()}>Find something to eat</Link><Link to="/offers" className={btn('light')}>See offers</Link></Empty></div>
    )
  const kitchens = [...new Set(lines.map((l) => dishById(l.dish).rest))]
  const more = dishes.filter((d) => ['singara', 'chocolate-cake', 'iced-coffee', 'butter-bun'].includes(d.id) && !lines.some((l) => l.dish === d.id)).slice(0, 3)
  return (
    <div className="wrap pt-4 pb-32 md:pt-12 md:pb-24">
      <Steps at={0} />
      <h1 className="display max-md:sr-only md:text-[47px]">Your cart</h1>
      <div className="mt-1 grid gap-8 md:mt-8 lg:grid-cols-[1fr_400px] lg:gap-14">
        <div>
          {kitchens.map((k) => { const r = restById(k); return (
            <section key={k} className="mb-4 rounded-[28px] bg-card px-4 shadow-card md:mb-5 md:px-7" aria-label={r.name}>
              <div className="flex items-center gap-3 border-b border-line py-4 md:py-5"><Mark r={r} className="size-11 text-[15px]" /><h2 className="display min-w-0 flex-1 truncate text-[20px]"><Link to={`/restaurants/${k}`} className="hover:text-brand-deep">{r.name}</Link></h2><span className="shrink-0 text-[15px] text-mute">{r.mins[0]}–{r.mins[1]} min</span></div>
              <ul><AnimatePresence initial={false}>
                {lines.filter((l) => dishById(l.dish).rest === k).map((l) => { const d = dishById(l.dish); return (
                  <motion.li key={l.key} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden border-b border-line last:border-0">
                    <div className="flex gap-4 py-4 md:gap-5 md:py-5"><DishThumb id={d.id} className="size-22 max-[359px]:size-16 md:size-28" />
                      <div className="flex min-w-0 flex-1 flex-col"><h3 className="leading-snug font-bold md:text-lg"><Link to={`/food/${d.id}`} className="-my-1.5 inline-block py-1.5 hover:text-brand-deep">{d.name}</Link></h3><p className="mt-0.5 text-sm text-mute">{l.picks.join(', ') || 'As the kitchen makes it'}</p>
                        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-3"><Stepper small removable qty={l.qty} onChange={(n) => setQty(l.key, n)} /><span className="num text-[18px] md:text-[22px]">{taka(l.unit * l.qty)}</span></div></div></div>
                  </motion.li>) })}
              </AnimatePresence></ul>
            </section>) })}
          {more.length > 0 && <section className="mt-10"><h2 className="mb-3 text-lg font-bold">Room for one more?</h2><ul className="scroll-x -mx-4 gap-3 px-4 md:mx-0 md:px-0 xl:grid xl:grid-cols-3">{more.map((d) => <li key={d.id} className="flex w-[264px] items-center gap-3 rounded-card bg-cream p-2.5 xl:w-auto"><Photo id={d.photo} alt="" sizes="64px" className="size-16 shrink-0 rounded-ctl" /><div className="min-w-0 flex-1"><p className="text-[15px] leading-tight font-semibold">{d.name}</p><p className="num text-lg">{taka(d.price)}</p></div><button type="button" onClick={() => add(d.id)} aria-label={`Add ${d.name}`} className={btn('line', '!min-h-11 !px-3')}><Plus className="size-5" /></button></li>)}</ul></section>}
        </div>
        <aside className="lg:sticky lg:top-28 lg:self-start"><Receipt title="Order summary" foot={<Link to="/checkout" className={btn('primary', 'min-h-14 w-full text-[17px] max-md:!hidden')}>Go to checkout<ArrowRight className="size-5" /></Link>}><Promo /></Receipt></aside>
      </div>
      <StickyBar><Link to="/checkout" className={btn('primary', 'min-h-[54px] w-full !justify-between')}><span>Checkout, {totals.count} items</span><span className="num text-xl">{taka(totals.total)}</span></Link></StickyBar>
    </div>
  )
}
