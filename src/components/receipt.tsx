import type { ReactNode } from 'react'
import { taka } from '../data'
import { useStore } from '../lib/store'

/** Price breakdown printed on a torn kitchen slip. Shared by cart, checkout and tracking. */
export function Receipt({ title, children, foot }: { title: string; children?: ReactNode; foot?: ReactNode }) {
  const { totals: t, promo } = useStore()
  const row = (k: string, v: string, green?: boolean) => <div className={green ? 'flex justify-between font-semibold text-leaf-deep' : 'flex justify-between text-ink-soft'}><dt>{k}</dt><dd className="num text-[17px]">{v}</dd></div>
  return (
    <div className="lifted">
      <section className="receipt bg-white" aria-label={title}>
        <div className="flex items-baseline justify-between px-5 pt-6 sm:px-6"><h2 className="display text-[26px]">{title}</h2><span className="text-sm text-mute">Token <span className="num text-lg text-ink">147</span></span></div>
        {children && <div className="px-5 pt-4 sm:px-6">{children}</div>}
        <dl className="perf mx-5 mt-5 space-y-2 pt-5 sm:mx-6">
          {row('Subtotal', taka(t.subtotal))}
          {t.discount > 0 && row(`Promo ${promo}`, `−${taka(t.discount)}`, true)}
          {row('Delivery', taka(t.delivery))}
          {row('VAT, 5%', taka(t.vat))}
        </dl>
        <div className="perf mx-5 mt-4 flex items-baseline justify-between pt-4 sm:mx-6"><span className="font-semibold">Total</span><span className="num text-[34px] leading-none" data-total>{taka(t.total)}</span></div>
        <div className="px-5 pt-5 pb-4 sm:px-6">{foot}</div>
      </section>
    </div>
  )
}
