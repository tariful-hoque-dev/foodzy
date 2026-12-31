import { dishes, plates, restaurants } from '../data'
import { DishCard, RestaurantCard } from '../components/cards'
import { Promos } from '../components/promos'
import { Plate, SectionHead } from '../components/ui'

export default function Offers() {
  const sale = dishes.filter((d) => d.was)
  const deals = restaurants.filter((r) => r.deal)
  return (
    <>
      <section className="relative overflow-hidden bg-cream">
        <div aria-hidden="true" className="checker absolute -top-40 right-[-140px] size-[420px] rotate-[18deg] [--a:var(--color-check-soft)] [--s:30px] md:size-[620px]" />
        <Plate eager shot={plates.bowl} size={420} className="!absolute -right-20 -bottom-24 w-[230px] shadow-lift md:right-[6%] md:-bottom-36 md:w-[440px]" />
        <div className="wrap relative pt-9 pb-28 md:py-28"><h1 className="display max-w-[10ch] text-[44px] md:text-[84px]">Eat more, pay less.</h1><p className="mt-4 max-w-[34ch] text-ink-soft md:mt-6 md:text-xl">Codes for your next order and dishes that cost less today.</p></div>
      </section>
      <section className="wrap py-10 md:py-20"><SectionHead title="Codes to use" sub="Tap one to copy it. FOODZY20 goes straight on your cart." /><Promos /></section>
      <section className="bg-card py-12 md:py-24"><div className="wrap"><SectionHead title="Marked down today" to="/explore?deal=1" link="Filter these" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 [&_article]:bg-paper">{sale.slice(0, 6).map((d) => <DishCard key={d.id} dish={d} sizes="(min-width:768px) 400px, 50vw" />)}</div></div></section>
      <section className="wrap py-12 md:py-24"><SectionHead title="Restaurants with a deal" to="/restaurants?show=offers" link="See all" />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">{deals.slice(0, 6).map((r) => <RestaurantCard key={r.id} r={r} />)}</div></section>
    </>
  )
}
