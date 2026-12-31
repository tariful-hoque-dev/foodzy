import { Link } from 'react-router-dom'
import { Check, Copy } from 'lucide-react'
import { offers, plates, shots } from '../data'
import { useStore } from '../lib/store'
import { cx, Photo, Plate, Reveal } from './ui'

/** Tear-off code button. Only FOODZY20 changes the total; the rest show the copied state. */
export function CodeButton({ code, className }: { code: string; className?: string }) {
  const { promo, applyPromo, say, codes, takeCode, lines } = useStore()
  const on = promo === code || codes.includes(code)
  const take = () => { takeCode(code); const ok = applyPromo(code); navigator.clipboard?.writeText(code).catch(() => {}); say(!ok ? `${code} copied` : lines.length ? `${code} is on your cart` : `${code} is ready for your next order`) }
  return (
    <button type="button" onClick={take} aria-label={`${on ? 'Copied' : 'Copy'} code ${code}`} className={cx('relative z-10 inline-flex min-h-12 items-center gap-2.5 rounded-full border-2 border-dashed px-5 font-bold tracking-wide transition active:scale-95', className)}>
      {code}{on ? <Check className="bump size-[18px]" strokeWidth={3} /> : <Copy className="size-[18px]" />}
    </button>
  )
}

/** Four promo banners with one clear lead */
export function Promos() {
  const [a, b, c, d] = offers
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
      <Reveal className="relative min-h-[430px] overflow-hidden rounded-[32px] bg-brand p-7 md:col-span-2 md:p-11 lg:col-span-7 lg:min-h-[560px] xl:row-span-2">
        <Plate shot={plates.pizza} size={560} className="!absolute -right-24 -bottom-32 w-[330px] shadow-[0_30px_60px_-15px_rgb(60_20_0/.55)] md:-right-16 md:-bottom-24 md:w-[500px] lg:-right-28 lg:-bottom-32 lg:w-[420px]" />
        <p className="num relative text-[104px] leading-[.9] tracking-[-.06em] md:text-[190px]">{a.big}</p>
        <p className="display relative mt-2 max-w-[14ch] text-[24px] md:text-[34px]">{a.text}</p>
        <p className="relative mt-3">{a.note}</p>
        <CodeButton code={a.code} className="mt-6 border-ink bg-solid text-on-solid hover:bg-solid-hover md:mt-8" />
      </Reveal>
      <Reveal delay={0.08} className="on-dark zoom relative min-h-[270px] overflow-hidden rounded-[32px] bg-night p-7 text-white md:col-span-2 lg:col-span-5">
        <Photo id={shots.burgers} alt="" sizes="(min-width:1024px) 540px, 100vw" className="absolute inset-0 size-full object-[70%_65%]" />
        <span className="absolute inset-0 bg-linear-to-r from-night from-15% to-transparent to-85%" />
        <div className="relative"><p className="num text-[56px] leading-none">{b.big}</p><p className="mt-3 max-w-[17ch] text-lg leading-snug font-semibold">{b.text}</p><CodeButton code={b.code} className="mt-6 border-white/60 bg-white/10 hover:bg-[white] hover:text-coal" /></div>
        <Link to="/restaurants/double-stack" aria-label="Open Double Stack" className="absolute inset-0" />
      </Reveal>
      <Reveal delay={0.12} className="on-dark flex min-h-[220px] flex-col rounded-[32px] bg-leaf-deep p-6 md:min-h-[270px] text-white lg:col-span-6 xl:col-span-2 xl:min-h-0 xl:max-2xl:p-5">
        <p className="num text-[48px] leading-none">{c.big}</p><p className="mt-3 leading-snug font-semibold">{c.text}</p><p className="mt-1 text-sm text-white/80">{c.note}</p><CodeButton code={c.code} className="mt-auto self-start border-white/60 !px-4 hover:bg-[white] hover:text-coal" />
      </Reveal>
      <Reveal delay={0.16} className="relative flex min-h-[220px] flex-col overflow-hidden rounded-[32px] bg-blush md:min-h-[270px] p-6 lg:col-span-6 xl:col-span-3 xl:min-h-0">
        <Photo id={shots.cake} alt="" sizes="260px" className="absolute -right-10 -bottom-10 size-44 rounded-full" />
        <p className="num text-[48px] leading-none">{d.big}</p><p className="mt-3 leading-snug font-semibold">{d.text}</p><p className="mt-1 text-sm text-ink-soft">{d.note}</p><CodeButton code={d.code} className="mt-auto self-start border-ink/50 bg-card !px-4 hover:border-ink" />
      </Reveal>
    </div>
  )
}
