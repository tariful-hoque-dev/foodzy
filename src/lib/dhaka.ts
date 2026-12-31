import file from '../data/dhaka.json?url'

/** Real places to eat in Dhaka, from OpenStreetMap. Loaded only when a page needs them. */
export type Dhaka = {
  asOf: string; areas: [string, number, number][]; types: string[]; kinds: string[]
  /** name, x, y (metres from the origin, y grows south), area, type, kinds bitmask, street, hours */
  places: [string, number, number, number, number, number, string?, string?][]
  /** rank 1 to 3, then x,y pairs */
  roads: number[][]; water: number[][]; edge: number[]
}
/** Kept in step with the data file so pages can name the size before it loads. Checked by scripts/check-dhaka.mjs. */
export const DHAKA_PLACES = 2777
export const DHAKA_AREAS = 70

let job: Promise<Dhaka> | undefined
export const loadDhaka = () => (job ??= fetch(file).then((r) => { if (!r.ok) throw new Error(`Dhaka data: ${r.status}`); return r.json() as Promise<Dhaka> }).catch((e) => { job = undefined; throw e }))

const KY = 110_750, KX = 111_320 * Math.cos((23.78 * Math.PI) / 180)
export const latLon = (x: number, y: number) => [(23.78 - y / KY).toFixed(6), (90.4 + x / KX).toFixed(6)].join(',')

/** Whether a place with mapped hours is open now, on Dhaka's clock. */
export function openNow(hours: string, now = new Date()) {
  if (hours === '24/7') return true
  const [a, b] = hours.split('-').map((t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m })
  const d = new Date(now.getTime() + 6 * 3600_000), t = d.getUTCHours() * 60 + d.getUTCMinutes()
  return a === b || (b > a ? t >= a && t < b : t >= a || t < b)
}
const clock = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h % 24 < 12 ? 'AM' : 'PM'}` }
export const hoursText = (h: string) => (h === '24/7' ? 'Open all day and night' : openNow(h) ? `Open until ${clock(h.split('-')[1])}` : `Opens at ${clock(h.split('-')[0])}`)
