import { categories, dishes, restaurants, shots } from '../data'
import { Cta, Photo, Reveal } from '../components/ui'

const beliefs = [
  ['Food first', 'Every screen starts with a photograph of something you want to eat. Buttons and menus stay out of its way.'],
  ['Nothing hidden', 'Delivery, VAT and discounts sit on one printed slip, from the first item to the last tap.'],
  ['Made for a thumb', 'On a phone the important buttons live at the bottom, where your hand already is.'],
]
export default function About() {
  return (
    <>
      <section className="on-dark relative flex min-h-[520px] items-end overflow-hidden bg-night text-white md:min-h-[min(720px,calc(100dvh-80px))]">
        <Photo eager id={shots.table} alt="Friends sharing burgers and fries around a table" sizes="100vw" className="absolute inset-0 size-full" />
        <div className="absolute inset-0 bg-linear-to-t from-night via-night/50 via-45% to-transparent" />
        <div className="wrap relative pt-40 pb-10 md:pb-20"><h1 className="display text-[48px] md:text-[104px]">Good Food.<br />Great Moments.</h1><p className="mt-5 max-w-[46ch] text-lg text-white/85 md:mt-7 md:text-xl">FOODZY is about the ten minutes after the bell rings, when everyone comes to the table.</p></div>
      </section>
      <section className="wrap grid gap-10 py-14 md:py-28 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
        <h2 className="display text-[32px] md:text-[52px]">Ordering in should feel like being looked after.</h2>
        <div className="space-y-5 text-ink-soft md:text-lg"><p>Dhaka eats well. Kacchi from a sealed pot, singara from the corner, ramen on a rainy Tuesday. FOODZY puts those places side by side and treats a ৳80 snack with the same care as a ৳1,450 platter.</p><p>The numbered token is the idea that holds it together. It is the slip a busy counter hands you, so you can stop watching the kitchen and go back to your friends.</p></div>
      </section>
      <section className="bg-card py-14 md:py-28"><div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <Reveal><Photo id={shots.kitchen} alt="A cook tossing a flaming pan" sizes="(min-width:1024px) 600px, 100vw" className="aspect-[4/5] w-full rounded-[32px] max-lg:aspect-[4/3]" /></Reveal>
        <div><h2 className="display text-[32px] md:text-[48px]">What we hold on to</h2><dl className="mt-6">{beliefs.map(([t, s]) => <div key={t} className="border-t border-line py-6"><dt className="text-xl font-bold">{t}</dt><dd className="mt-1.5 max-w-[48ch] text-ink-soft">{s}</dd></div>)}</dl></div>
      </div></section>
      <section className="wrap py-14 md:py-28"><div className="grid gap-10 rounded-[32px] bg-brand p-7 md:p-14 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div><h2 className="display text-[32px] md:text-[52px]">This is a design concept.</h2><p className="mt-4 max-w-[48ch] md:text-lg">FOODZY is a complete interface, designed and built by Tariful Hoque, IT Intern in the AIC Wing at YSSE. The {restaurants.length} restaurants, {dishes.length} dishes and {categories.length} categories are sample content, and no real order is placed.</p></div>
        <div className="flex lg:justify-end"><Cta to="/explore" kind="dark">Explore the menu</Cta></div>
      </div></section>
    </>
  )
}
