import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ChevronDown, Clock, MapPin, Navigation, Search, X } from 'lucide-react'
import { plain } from '../data'
import { useParam } from '../lib/nav'
import { DHAKA_AREAS, DHAKA_PLACES, hoursText, latLon, loadDhaka, openNow, type Dhaka as Data } from '../lib/dhaka'
import { CityMap, type MapHandle } from '../components/citymap'
import { btn, Button, cx, Empty, IconButton, Segments } from '../components/ui'

const PAGE = 40
const n = (x: number) => x.toLocaleString('en-US')

export default function Dhaka() {
  const [data, setData] = useState<Data>()
  const [bad, setBad] = useState(false)
  const load = () => { setBad(false); loadDhaka().then(setData, () => setBad(true)) }
  useEffect(load, [])
  const head = (
    <>
      <Segments at="dhaka" />
      <h1 className="display mt-6 max-w-[14ch] text-[36px] md:mt-8 md:text-[60px]">Everywhere to eat in Dhaka</h1>
      <p className="mt-3 max-w-[52ch] text-ink-soft md:mt-4 md:text-lg">{n(DHAKA_PLACES)} real places in {DHAKA_AREAS} areas, from kacchi houses to tea stalls, exactly where they stand on the map.</p>
    </>
  )
  return (
    <div className="wrap pt-6 pb-28 md:pt-10 md:pb-20">
      {data ? <Finder data={data} head={head} /> : (
        <div className={GRID}><div>{head}</div>
          {bad ? <div className="lg:col-start-2"><Empty title="The map did not load" text="Check your connection and try once more."><Button kind="dark" onClick={load}>Try again</Button></Empty></div>
            : <div className="skeleton h-[46dvh] rounded-[28px] lg:h-[calc(100dvh-150px)]" role="status" aria-label="Loading the map" />}
        </div>)}
    </div>
  )
}

const GRID = 'grid items-start gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:grid-rows-[auto_1fr]'
const picker = 'field !rounded-full appearance-none truncate !pr-11 text-base'

function Finder({ data, head }: { data: Data; head: ReactNode }) {
  const [params, set, setParams] = useParam()
  const q = params.get('q') ?? '', area = data.areas.findIndex((a) => a[0] === params.get('area')), kind = data.kinds.indexOf(params.get('serves') ?? '')
  const [picked, setPicked] = useState<number | null>(null)
  const [limit, setLimit] = useState(PAGE)
  const map = useRef<MapHandle>(null), list = useRef<HTMLUListElement>(null), frame = useRef<HTMLDivElement>(null)
  const text = useDeferredValue(plain(q))
  const words = useMemo(() => data.places.map((p) => plain(`${p[0]} ${data.areas[p[3]][0]} ${p[6] ?? ''} ${data.types[p[4]]}`)), [data])
  const show = useMemo(() => data.places.flatMap((p, i) => (area < 0 || p[3] === area) && (kind < 0 || p[5] & (1 << kind)) && (!text || text.split(' ').every((w) => words[i].includes(w))) ? [i] : []), [data, area, kind, text])
  const perArea = useMemo(() => { const c = data.areas.map(() => 0); data.places.forEach((p) => c[p[3]]++); return c }, [data])
  const first = useRef(true)
  useEffect(() => {
    setLimit(PAGE); setPicked((i) => (i != null && show.includes(i) ? i : null))
    if (first.current && area < 0 && kind < 0 && !text) { first.current = false; return }
    first.current = false
    if (show.length) map.current?.fit(show.map((i) => [data.places[i][1], data.places[i][2]]))
  }, [show])
  const pick = (i: number, fromMap?: boolean) => {
    setPicked(i); const p = data.places[i]
    if (!fromMap) { map.current?.focus(p[1], p[2]); if (innerWidth < 1024) frame.current?.scrollIntoView({ block: 'center' }) }
    else { const at = show.indexOf(i); if (at >= limit) setLimit(at + 5); requestAnimationFrame(() => requestAnimationFrame(() => { const row = list.current?.querySelector<HTMLElement>(`[data-i="${i}"]`); if (row && innerWidth >= 1024) row.scrollIntoView({ block: 'nearest' }) })) }
  }
  const p = picked == null ? null : data.places[picked]
  const clear = () => setParams({}, { replace: true })
  return (
    <div className={GRID}>
      <div>
        {head}
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 md:mt-8">
          <div className="relative col-span-2"><Search className="absolute top-1/2 left-5 size-5 -translate-y-1/2 text-brand-deep" aria-hidden="true" /><input type="search" aria-label="Search places in Dhaka" placeholder="Name, street or area" value={q} onChange={(e) => set('q', e.target.value || null)} className="field !rounded-full !pl-13" /></div>
          <div className="relative"><select aria-label="Area" value={area < 0 ? '' : data.areas[area][0]} onChange={(e) => set('area', e.target.value || null)} className={picker}><option value="">All of Dhaka</option>{data.areas.map((a, i) => ({ name: a[0], c: perArea[i] })).sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true })).map((a) => <option key={a.name} value={a.name}>{a.name} ({a.c})</option>)}</select><ChevronDown className="pointer-events-none absolute top-1/2 right-5 size-4 -translate-y-1/2" aria-hidden="true" /></div>
          <div className="relative"><select aria-label="What they serve" value={kind < 0 ? '' : data.kinds[kind]} onChange={(e) => set('serves', e.target.value || null)} className={picker}><option value="">Any kind of food</option>{data.kinds.map((k) => <option key={k}>{k}</option>)}</select><ChevronDown className="pointer-events-none absolute top-1/2 right-5 size-4 -translate-y-1/2" aria-hidden="true" /></div>
        </div>
      </div>

      <div ref={frame} className="relative lg:sticky lg:top-26 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <CityMap data={data} show={show.length === data.places.length ? undefined : show} picked={picked} onPick={(i) => pick(i, true)} handle={map} className="h-[46dvh] min-h-[320px] rounded-[28px] shadow-card lg:h-[calc(100dvh-150px)] lg:min-h-[480px]" />
        {p && (
          <div className="page absolute inset-x-3 bottom-3 rounded-[22px] bg-card p-4 shadow-lift md:inset-x-4 md:bottom-4 md:p-5" aria-live="polite">
            <div className="flex items-start gap-3"><div className="min-w-0 flex-1"><p className="display truncate text-[20px] !leading-[1.35] md:text-[24px]">{p[0]}</p><p className="truncate text-[15px] text-ink-soft">{data.types[p[4]]} in {data.areas[p[3]][0]}{p[6] ? `, ${p[6]}` : ''}</p>{p[7] && <p className={cx('mt-1 flex items-center gap-1.5 text-[15px] font-semibold', openNow(p[7]) ? 'text-leaf-ink' : 'text-mute')}><Clock className="size-4" />{hoursText(p[7])}</p>}</div>
              <IconButton label="Close" onClick={() => setPicked(null)} className="-mt-1 -mr-1 !bg-cream"><X className="size-5" /></IconButton></div>
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${latLon(p[1], p[2])}`} target="_blank" rel="noreferrer" className={btn('primary', 'mt-3 w-full md:w-auto')}><Navigation className="size-[18px]" />Get directions</a>
          </div>
        )}
      </div>

      <div>
        <p className="pb-3 text-ink-soft" aria-live="polite"><span className="num text-lg text-ink">{n(show.length)}</span> {show.length === 1 ? 'place' : 'places'}{area >= 0 && ` in ${data.areas[area][0]}`}</p>
        {show.length ? <>
          <ul ref={list} className="divide-y divide-line border-y border-line">
            {show.slice(0, limit).map((i) => { const r = data.places[i]; return (
              <li key={i} data-i={i} className="scroll-my-28"><button type="button" aria-pressed={i === picked} onClick={() => pick(i)} className={cx('flex w-full items-center gap-4 px-2 py-3.5 text-left transition md:px-3', i === picked ? 'bg-cream' : 'hover:bg-cream')}>
                <MapPin className={cx('size-5 shrink-0', i === picked ? 'fill-brand text-ink' : 'text-brand')} aria-hidden="true" />
                <span className="min-w-0 flex-1"><span className="block truncate font-bold md:text-[17px]">{r[0]}</span><span className="block truncate text-[15px] text-ink-soft">{data.types[r[4]]} in {data.areas[r[3]][0]}{r[6] ? `, ${r[6]}` : ''}</span></span>
                {r[7] && openNow(r[7]) && <span className="shrink-0 text-sm font-semibold text-leaf-ink">Open now</span>}
              </button></li>) })}
          </ul>
          {show.length > limit && <Button kind="line" className="mt-5 w-full" onClick={() => setLimit(limit + PAGE)}>Show {Math.min(PAGE, show.length - limit)} more</Button>}
        </> : <Empty title="No place matches that" text="Try a shorter name, or look across all of Dhaka."><Button kind="dark" onClick={clear}>Show every place</Button></Empty>}
        <p className="mt-6 text-sm text-mute">These are real businesses listed by <a className="font-semibold text-ink underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>, as mapped on 31 December 2026. They are not FOODZY partners, so there is no menu, price or rating for them here. Some small shops are not mapped yet, and the area is the nearest known neighbourhood.</p>
      </div>
    </div>
  )
}
