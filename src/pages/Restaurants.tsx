import { useSearchParams } from 'react-router-dom'
import { restaurants, type Restaurant } from '../data'
import { RestaurantCard } from '../components/cards'
import { Chip } from '../components/ui'

const isLate = (r: Restaurant) => ['1 AM', '3 AM', '12 AM'].includes(r.closes)
const tabs: { id: string; name: string; test: (r: Restaurant) => boolean }[] = [
  { id: 'all', name: 'All kitchens', test: () => true },
  { id: 'offers', name: 'With offers', test: (r) => !!r.deal },
  { id: 'fast', name: 'Under 30 min', test: (r) => r.mins[1] <= 30 },
  { id: 'free', name: 'Free delivery', test: (r) => r.fee === 0 },
  { id: 'top', name: 'Rated 4.7 and up', test: (r) => r.rating >= 4.7 },
  { id: 'late', name: 'Open late', test: isLate },
]

export default function Restaurants() {
  const [params, setParams] = useSearchParams()
  const tab = tabs.find((t) => t.id === params.get('show')) ?? tabs[0]
  const list = restaurants.filter(tab.test)
  // Wide cards are placed so every row of the three-column grid ends flush
  const wide = list.length === 9 ? [0, 3, 7] : list.length % 3 === 2 ? [0] : list.length % 3 === 1 ? [0, 3] : []
  return (
    <div className="pb-28 md:pb-24">
      <div className="wrap pt-5 md:pt-14"><h1 className="display text-[36px] md:text-[60px]">{restaurants.length} kitchens near you</h1><p className="mt-2 max-w-[52ch] text-ink-soft md:text-lg">Every one is within five kilometres, so the food does not spend longer on the road than on the fire.</p></div>
      <div className="wrap max-md:!px-0"><div role="group" aria-label="Filter kitchens" className="scroll-x gap-2 py-5 max-md:px-4 md:py-8">{tabs.map((t) => <Chip key={t.id} on={t === tab} onClick={() => setParams(t.id === 'all' ? {} : { show: t.id }, { replace: true })}>{t.name}</Chip>)}</div></div>
      <div className="wrap grid grid-flow-dense gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {list.map((r, i) => <RestaurantCard key={r.id} r={r} wide={wide.includes(i)} />)}
      </div>
    </div>
  )
}
