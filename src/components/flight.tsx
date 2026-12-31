import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronsDown, Rocket } from 'lucide-react'
import { plates } from '../data'
import { createCity, ease, LEGS, looks, type City } from '../lib/city'
import { DHAKA_AREAS, DHAKA_PLACES, loadDhaka, type Dhaka } from '../lib/dhaka'
import { calm } from '../lib/theme'
import { useStore } from '../lib/store'
import { CityMap } from './citymap'
import { btn, Cta, Plate, url } from './ui'
import { Link } from 'react-router-dom'

const count = DHAKA_PLACES.toLocaleString('en-US')
const webgl = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }

/** A plate leaves Old Dhaka and crosses the real city. Scrolling flies it; the faster you scroll, the faster it goes. */
export function Flight() {
  const [mode, setMode] = useState<'fly' | 'still'>(() => (calm() || !webgl() ? 'still' : 'fly'))
  return mode === 'fly' ? <Fly onFail={() => setMode('still')} /> : <Still />
}

const Actions = () => <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 md:mt-8"><Cta to="/dhaka">Open the Dhaka map</Cta><Link to="/explore" className="inline-flex min-h-12 items-center font-bold underline decoration-brand decoration-2 underline-offset-4">Order from the menu</Link></div>

function Still() {
  const [data, setData] = useState<Dhaka>()
  useEffect(() => { loadDhaka().then(setData, () => {}) }, [])
  return (
    <section className="wrap grid items-center gap-8 py-14 md:grid-cols-2 md:py-24 lg:gap-16" aria-label="Places to eat across Dhaka">
      <div><h2 className="display text-[36px] md:text-[60px]">Every orange roof is a real kitchen.</h2><p className="mt-4 max-w-[42ch] text-ink-soft md:text-lg">{count} places to eat in {DHAKA_AREAS} areas of Dhaka, each one where it really stands.</p><Actions /></div>
      <div className="h-[420px] overflow-hidden rounded-[32px] bg-cream md:h-[560px]">{data && <CityMap still data={data} className="size-full" />}</div>
    </section>
  )
}

function Fly({ onFail }: { onFail: () => void }) {
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), tags = useRef<HTMLCanvasElement>(null)
  const one = useRef<HTMLDivElement>(null), two = useRef<HTMLDivElement>(null), three = useRef<HTMLDivElement>(null)
  const area = useRef<HTMLSpanElement>(null), sum = useRef<HTMLSpanElement>(null), mach = useRef<HTMLSpanElement>(null), plate = useRef<HTMLDivElement>(null), skip = useRef<HTMLButtonElement>(null)
  const { place } = useStore()
  const auto = useRef(0)
  /** Flies the whole route by itself. Any scroll, touch or key gives control back. */
  const launch = () => {
    const el = root.current!, top = el.getBoundingClientRect().top + scrollY, len = el.offsetHeight - innerHeight, from = Math.max(0, (scrollY - top) / len), t0 = performance.now(), ms = 9000 * (1 - from)
    const off = () => { cancelAnimationFrame(auto.current); removeEventListener('wheel', off); removeEventListener('touchstart', off); removeEventListener('keydown', off) }
    const step = (now: number) => { const t = Math.min(1, Math.max(0, (now - t0) / ms)); scrollTo({ top: top + len * (from + (1 - from) * (t * 0.8 + 0.2 * t * t * (3 - 2 * t))), behavior: 'instant' }); if (t < 1) auto.current = requestAnimationFrame(step); else off() }
    addEventListener('wheel', off, { passive: true }); addEventListener('touchstart', off, { passive: true }); addEventListener('keydown', off); auto.current = requestAnimationFrame(step)
  }
  useLayoutEffect(() => () => cancelAnimationFrame(auto.current), []) // before the next page takes its place, so it never inherits the ride

  useEffect(() => {
    const el = root.current!, box = stage.current!
    let city: City | null = null, canvas: HTMLCanvasElement | null = null, raf = 0, dead = false, on = false, asked = false
    let p = 0, v = 0, last = 0, w = 0, h = 0, dpr = 1, slow = 0, leg = -1, sums: number[] = [], flow = 0, speed = 0, shown = '', boomAt = -9, boomer: [number, number] = [0, 0], rollAt = -9, passed = 0
    const small = innerWidth < 768

    const size = () => {
      if (!tags.current) return // the page is already on its way out
      w = box.clientWidth; h = box.clientHeight
      const t = tags.current!, d = Math.min(2, devicePixelRatio || 1); t.width = w * d; t.height = h * d
      city?.size(Math.round(w * dpr), Math.round(h * dpr))
    }
    const start = async () => {
      asked = true
      try {
        const data = await loadDhaka(); if (dead) return
        canvas = document.createElement('canvas'); canvas.className = 'absolute inset-0 size-full'; canvas.setAttribute('aria-hidden', 'true')
        canvas.addEventListener('webglcontextlost', () => !dead && onFail())
        dpr = Math.min(small ? 1.5 : 1.6, devicePixelRatio || 1)
        city = createCity(canvas, data, small); if (!city) return onFail()
        const shot = plates.ramen, pic = new Image(); pic.crossOrigin = 'anonymous'; pic.onload = () => { if (!dead && city) city.serve(pic, shot.cx, shot.cy, shot.r) }; pic.src = url(shot.id, 900)
        sums = LEGS.map(([, names]) => data.places.filter((q) => names.includes(data.areas[q[3]][0])).length)
        box.prepend(canvas); size(); canvas.animate([{ opacity: 0 }, { opacity: 1 }], 700)
        if (on && !raf) raf = requestAnimationFrame(tick)
      } catch { if (!dead) onFail() }
    }
    const show = (n: HTMLElement | null, a: number, y = 0) => { if (!n) return; n.style.opacity = String(a); n.style.visibility = a < 0.02 ? 'hidden' : 'visible'; n.style.transform = `translateY(${y}px)` }

    const tick = (now: number) => {
      raf = on && city ? requestAnimationFrame(tick) : 0
      if (!city || !plate.current) return
      const real = last ? now - last : 16, dt = Math.min(0.05, real / 1000); last = now
      // drop resolution on a machine that cannot keep up
      if (real < 200) { slow = slow * 0.95 + real * 0.05; if (slow > 27 && dpr > 0.75) { dpr = Math.max(0.75, dpr * 0.8); slow = 16; size() } }
      const r = el.getBoundingClientRect(), goal = Math.min(1, Math.max(0, -r.top / (r.height - h)))
      const was = p; p += (goal - p) * (1 - Math.exp(-dt * 6.5)); if (Math.abs(goal - p) < 1e-5) p = goal
      v += ((p - was) / dt - v) * 0.3
      const wide = w >= 768, dark = document.documentElement.dataset.theme === 'dark', t = now / 1000
      const run = ease(0.24, 0.36, p) * (1 - ease(0.82, 0.93, p)), land = ease(0.87, 0.985, p), go = city.travelled(p), far = go - city.travelled(was)
      const rush = Math.min(1, 0.16 + Math.abs(v) * 6.5) * run
      flow = (flow + dt * (0.35 + Math.abs(v) * 9)) % 1000
      // real distance on the map over real time, in units of the speed of sound
      speed += ((Math.abs(far) * 100) / Math.max(0.008, real / 1000) / 343 - speed) * 0.12
      // crossing a hoop at speed sets off a boom, and every second one rolls the plate
      const over = city.gates.find((s) => go - far + 1 < s && go + 1 >= s)
      if (over !== undefined && rush > 0.45) { boomAt = t; boomer = city.spot(over); if (passed++ % 2 === 0) rollAt = t }
      const boom = t - boomAt, kick = boom < 0.45 ? (1 - boom / 0.45) ** 2 * 0.022 : 0, x01 = Math.min(1, (t - rollAt) / 0.75), barrel = x01 * x01 * (3 - 2 * x01) * Math.PI * 2

      /* the plate */
      const roll = city.pose(p, w / h).roll, drop = ease(0.1, 0.27, p)
      const s = Math.min(w * (wide ? 0.23 : 0.46), h * 0.4), bob = Math.sin(t * 2.2) * 5 * run
      const px = w * (wide ? 0.62 + 0.12 * land : 0.5) + Math.sin(t * 1.3) * w * 0.012 * run - roll * w * 0.12, py = (h * (wide ? 0.7 : 0.69) - land * h * (wide ? 0.18 : 0.4)) * drop - (1 - drop) * s * 1.2 + bob - rush * h * 0.03
      const tilt = 67 * (1 - land), grow = (0.55 + 0.45 * drop) * (1 + land * (wide ? 0.95 : 0.35)), bank = -roll * 1.5 + Math.sin(t * 1.3) * 0.06 * run, ready = city.served(), hidden = drop < 0.01
      const m = city.frame({
        p, v, look: looks[dark ? 'dark' : 'light'], t, rush, flow, boom, at: boomer,
        sx: (wide ? 0.34 * (1 - ease(0.08, 0.26, p)) : 0) + Math.sin(t * 71) * kick, sy: (wide ? 0 : -0.16 * (1 - ease(0.1, 0.26, p))) + Math.cos(t * 83) * kick,
        plate: { x: (px / w) * 2 - 1, y: 1 - (py / h) * 2, size: hidden ? 0 : (s * grow) / h, tilt: (tilt * Math.PI) / 180, bank, roll: barrel, spin: -p * 26, paper: ease(0.88, 0.94, p), turn: ((1 - land) * 60 - 14) / 57.3, wide: ((s * 2.3 * (wide ? 1 : 0.72)) / h) * (0.3 + 0.7 * land) },
      })
      // a flat stand-in until the photo arrives, or if it never does
      const n = plate.current!; n.style.visibility = ready || hidden ? 'hidden' : 'visible'
      if (!ready) { n.style.width = n.style.height = s + 'px'; n.style.transform = `translate(${px - s / 2}px,${py - s / 2}px) perspective(${h}px) rotateX(${tilt}deg) rotateZ(${(bank * -57 + p * 1500).toFixed(1)}deg) scale(${grow.toFixed(3)})` }

      /* captions */
      show(one.current, 1 - ease(0.1, 0.19, p), -ease(0.1, 0.19, p) * 60); show(two.current, run); show(three.current, ease(0.92, 0.985, p), (1 - ease(0.92, 0.985, p)) * 40); show(skip.current, 1 - ease(0.8, 0.88, p))
      const g = city.leg(p)
      if (g !== leg) { leg = g; area.current!.textContent = LEGS[g][0]; sum.current!.textContent = `${sums[g]} places to eat`; if (run > 0.3) area.current!.animate([{ transform: `translateX(${v < 0 ? -60 : 60}px) skewX(${v < 0 ? 14 : -14}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }) }

      const say = `Mach ${speed.toFixed(1)}`; if (say !== shown) { shown = say; mach.current!.textContent = say }

      /* shop signs */
      const k = tags.current!, d = k.width / w, x = k.getContext('2d')!; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h)
      if (run > 0.02) {
        const seen: [number, number, number, string][] = []
        for (const q of city.signs) { const cw = m[3] * q.x + m[7] * q.y + m[11] * q.z + m[15]; if (cw < 0.9 || cw > 30) continue; const sx = ((m[0] * q.x + m[4] * q.y + m[8] * q.z + m[12]) / cw / 2 + 0.5) * w, sy = (0.5 - (m[1] * q.x + m[5] * q.y + m[9] * q.z + m[13]) / cw / 2) * h; if (sx > -200 && sx < w + 200 && sy > -60 && sy < h) seen.push([cw, sx, sy, q.name]) }
        x.textAlign = 'center'; x.textBaseline = 'middle'
        let cut = !ready || hidden
        // the plate hangs about 1.6 units ahead: farther signs pass behind it, nearer ones in front
        const punch = () => { cut = true; x.save(); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-out'; x.translate(px, py); x.rotate(-bank); x.beginPath(); x.ellipse(0, 0, (s * grow) / 2 + 2, ((s * grow) / 2) * Math.max(0.42, Math.cos((tilt * Math.PI) / 180)) + 2, 0, 0, 7); x.fill(); x.restore() }
        for (const [cw, sx, sy, name] of seen.sort((a, b) => b[0] - a[0])) {
          const fs = Math.min(34, (h * 0.075) / cw + 7), a = run * ease(30, 20, cw) * ease(0.9, 1.7, cw); if (a < 0.03) continue
          if (!cut && cw < 1.6) punch()
          x.font = `700 ${fs.toFixed(1)}px "Plus Jakarta Sans", sans-serif`; const tw = x.measureText(name).width + fs * 1.3, th = fs * 1.9
          x.globalAlpha = a; x.fillStyle = dark ? '#ff7a3d' : '#202124'; x.fillRect(sx - 0.75, sy + th / 2, 1.5, (h * 0.9) / cw)
          x.beginPath(); x.roundRect(sx - tw / 2, sy - th / 2, tw, th, fs * 0.45); x.fillStyle = dark ? '#2a201a' : '#ffffff'; x.fill(); x.lineWidth = Math.max(1, fs * 0.08); x.strokeStyle = dark ? '#ff7a3d' : '#202124'; x.stroke()
          x.fillStyle = dark ? '#ffe9d8' : '#202124'; x.fillText(name, sx, sy + fs * 0.05)
        }
        if (!cut) punch()
        x.globalAlpha = 1
      }
    }
    const early = new IntersectionObserver(([e]) => { if (e.isIntersecting && !asked) start() }, { rootMargin: '900px 0px' })
    const live = new IntersectionObserver(([e]) => { on = e.isIntersecting; last = 0; if (on && city && !raf) raf = requestAnimationFrame(tick) })
    const ro = new ResizeObserver(size)
    early.observe(el); live.observe(el); ro.observe(box)
    return () => { dead = true; cancelAnimationFrame(raf); early.disconnect(); live.disconnect(); ro.disconnect(); city?.dispose(); canvas?.remove() }
  }, [])

  return (
    <section ref={root} aria-label="A plate flies across Dhaka" className="relative h-[430dvh] bg-paper md:h-[500dvh]">
      <div ref={stage} className="sticky top-0 h-dvh overflow-hidden">
        <canvas ref={tags} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
        <div ref={plate} aria-hidden="true" className="invisible absolute top-0 left-0 rounded-full"><Plate shot={plates.ramen} size={420} className="size-full" /></div>

        <div className="pointer-events-none absolute inset-0"><div className="wrap relative h-full">
          <div ref={one} className="scrim absolute top-[92px] left-0 px-[inherit] md:top-1/2 md:-mt-36 max-md:right-0"><h2 className="display max-w-[12ch] text-[clamp(40px,5.8vw,84px)] !leading-[1]">Every orange roof is a real kitchen.</h2><p className="mt-4 max-w-[34ch] text-ink-soft md:mt-6 md:text-xl">{count} places to eat in {DHAKA_AREAS} areas of Dhaka, each one where it really stands.</p><div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 md:mt-8"><button type="button" onClick={launch} className={btn('primary', 'pointer-events-auto')}><Rocket className="size-5" aria-hidden="true" />Launch the plate</button><p className="flex items-center gap-2 font-bold"><ChevronsDown className="size-5 text-brand" />Scroll to fly</p></div></div>
          <div ref={two} aria-hidden="true" className="invisible absolute top-24 left-0 px-[inherit] opacity-0 md:top-auto md:bottom-12"><span ref={area} className="display outlined block text-[clamp(44px,7vw,108px)] !leading-[.95]">Old Dhaka</span><span className="outlined mt-1 flex gap-5 font-bold md:mt-2 md:text-2xl"><span ref={sum} /><span ref={mach} className="text-brand-deep tabular-nums" /></span></div>
          <div ref={three} className="invisible absolute bottom-24 left-0 px-[inherit] opacity-0 md:top-1/2 md:bottom-auto md:-mt-40"><div className="pointer-events-auto"><h2 className="display outlined max-w-[9ch] text-[clamp(42px,6.4vw,92px)] !leading-[.98]">Still hot at your gate.</h2><p className="outlined mt-4 max-w-[34ch] font-medium md:mt-6 md:text-xl">From Old Dhaka to {place.label === 'Home' ? 'home' : place.label}, past the places this city really eats at.</p><Actions /></div></div>
          <button ref={skip} type="button" onClick={() => document.getElementById('menu')?.scrollIntoView({ behavior: 'instant' })} className="pointer-events-auto absolute right-[clamp(16px,4vw,48px)] bottom-24 min-h-11 rounded-full bg-card px-5 text-[15px] font-semibold shadow-card transition hover:bg-cream md:bottom-12">Skip the flight</button>
        </div></div>
      </div>
    </section>
  )
}
