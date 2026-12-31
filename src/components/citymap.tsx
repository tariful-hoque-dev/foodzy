import { useEffect, useImperativeHandle, useMemo, useRef, type Ref } from 'react'
import { LocateFixed, Minus, Plus } from 'lucide-react'
import type { Dhaka } from '../lib/dhaka'
import { calm, useTheme } from '../lib/theme'
import { cx, IconButton } from './ui'

const inks = {
  light: { land: '#e9e4da', city: '#f4f0e8', water: '#c3dde1', road: '#ffffff', far: '#cfc7ba', dot: '#ff6b35', text: '#202124', halo: '#fafaf8' },
  dark: { land: '#100d0b', city: '#1a1512', water: '#152a30', road: '#3b2e25', far: '#4d4037', dot: '#ff7a3d', text: '#f7f1e8', halo: '#141110' },
}
type View = { k: number; x: number; y: number }
export type MapHandle = { focus: (x: number, y: number, k?: number) => void; fit: (pts: number[][]) => void }

/** A flat, movable map of every place. `show` holds the indexes that match the current filters. */
export function CityMap({ data, show, picked, onPick, handle, still, className }: { data: Dhaka; show?: number[]; picked?: number | null; onPick?: (i: number) => void; handle?: Ref<MapHandle>; still?: boolean; className?: string }) {
  const el = useRef<HTMLCanvasElement>(null)
  const theme = useTheme()
  const now = useRef<View>({ k: 0, x: 0, y: 0 }), goal = useRef<View>({ k: 0, x: 0, y: 0 }), raf = useRef(0), draw = useRef(() => {})
  const paths = useMemo(() => {
    const line = (p: Path2D, a: number[], from: number) => { p.moveTo(a[from], a[from + 1]); for (let i = from + 2; i < a.length; i += 2) p.lineTo(a[i], a[i + 1]) }
    const roads = [1, 2, 3].map((r) => { const p = new Path2D(); data.roads.forEach((a) => a[0] === r && line(p, a, 1)); return p })
    const water = new Path2D(), edge = new Path2D(); data.water.forEach((a) => { line(water, a, 0); water.closePath() }); line(edge, data.edge, 0)
    return { roads, water, edge }
  }, [data])
  const box = useMemo(() => { const xs = data.places.map((p) => p[1]), ys = data.places.map((p) => p[2]); return [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]] }, [data])

  draw.current = () => {
    const c = el.current; if (!c) return
    const g = c.getContext('2d')!, dpr = c.width / (c.clientWidth || 1), v = now.current, ink = inks[theme], w = c.clientWidth, h = c.clientHeight
    const k = v.k * dpr, tx = c.width / 2 - v.x * k, ty = c.height / 2 - v.y * k
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = ink.land; g.fillRect(0, 0, c.width, c.height)
    g.setTransform(k, 0, 0, k, tx, ty); g.fillStyle = ink.city; g.fill(paths.edge); g.fillStyle = ink.water; g.fill(paths.water)
    g.strokeStyle = ink.road; g.lineCap = g.lineJoin = 'round'
    paths.roads.forEach((p, i) => { g.lineWidth = Math.max([0.7, 1.1, 1.8][i] / v.k, [14, 20, 28][i]); g.stroke(p) })
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const X = (x: number) => (x - v.x) * v.k + w / 2, Y = (y: number) => (y - v.y) * v.k + h / 2, r = Math.min(7, Math.max(1.7, v.k * 26))
    const dots = (list: number[] | null, col: string, size: number) => {
      g.fillStyle = col; g.beginPath()
      const one = (p: Dhaka['places'][number]) => { const x = X(p[1]), y = Y(p[2]); if (x > -9 && y > -9 && x < w + 9 && y < h + 9) { g.moveTo(x + size, y); g.arc(x, y, size, 0, 7) } }
      if (list) list.forEach((i) => one(data.places[i])); else data.places.forEach(one)
      g.fill()
    }
    if (show && show.length < data.places.length) dots(null, ink.far, r * 0.7)
    dots(show ?? null, ink.dot, r)
    g.font = '600 13px "DM Sans", "Hind Siliguri", sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = ink.halo
    const taken: number[][] = []
    const label = (t: string, x: number, y: number, col: string) => { const half = g.measureText(t).width / 2 + 5; if (x < -half || x > w + half || y < 0 || y > h || taken.some((b) => Math.abs(b[0] - x) < b[2] + half && Math.abs(b[1] - y) < 17)) return; taken.push([x, y, half]); g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y) }
    if (v.k < 0.16) data.areas.slice(0, v.k < 0.05 ? 26 : 70).forEach((a) => label(a[0], X(a[1]), Y(a[2]) + 4, ink.text))
    else { g.font = '500 12.5px "DM Sans", "Hind Siliguri", sans-serif'; (show ?? data.places.map((_, i) => i)).forEach((i) => { const p = data.places[i]; label(p[0], X(p[1]), Y(p[2]) + r + 14, ink.text) }) }
    if (picked != null) { const p = data.places[picked], x = X(p[1]), y = Y(p[2]); g.fillStyle = ink.text; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 6, y - 12, x - 15, y - 17, x - 15, y - 27); g.arc(x, y - 27, 15, Math.PI, 0); g.bezierCurveTo(x + 15, y - 17, x + 6, y - 12, x, y); g.fill(); g.fillStyle = ink.dot; g.beginPath(); g.arc(x, y - 27, 7, 0, 7); g.fill() }
  }
  const run = () => {
    cancelAnimationFrame(raf.current)
    const step = () => {
      const a = now.current, b = goal.current
      const near = Math.abs(a.k / b.k - 1) < 0.004 && Math.hypot(a.x - b.x, a.y - b.y) * b.k < 0.4
      if (near || calm()) now.current = { ...b }
      else { a.k *= (b.k / a.k) ** 0.18; a.x += (b.x - a.x) * 0.18; a.y += (b.y - a.y) * 0.18 }
      draw.current(); if (!near && !calm()) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }
  const fit = (pts: number[][]) => {
    const c = el.current; if (!c || !pts.length) return
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), d = Math.min(...ys), e = Math.max(...ys)
    goal.current = { k: Math.min(0.4, (c.clientWidth - 60) / Math.max(b - a, 300), (c.clientHeight - 60) / Math.max(e - d, 300)), x: (a + b) / 2, y: (d + e) / 2 }
    if (!now.current.k) now.current = { ...goal.current }
    run()
  }
  const zoom = (f: number, x = 0, y = 0) => { const g = goal.current, k = Math.min(1.2, Math.max(0.012, g.k * f)); g.x += x / g.k - x / k; g.y += y / g.k - y / k; g.k = k; run() }
  useImperativeHandle(handle, () => ({ fit, focus: (x, y, k = 0.32) => { goal.current = { x, y, k: Math.max(goal.current.k, k) }; run() } }))

  useEffect(() => {
    const c = el.current!, ro = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); c.width = Math.round(c.clientWidth * d); c.height = Math.round(c.clientHeight * d); if (now.current.k) draw.current(); else fit(box) })
    ro.observe(c); return () => { ro.disconnect(); cancelAnimationFrame(raf.current) }
  }, [box])
  useEffect(() => { if (now.current.k) draw.current() }, [theme, show, picked, data])
  useEffect(() => { document.fonts?.ready.then(() => now.current.k && draw.current()) }, [])

  useEffect(() => {
    if (still) return
    const c = el.current!, live = new Map<number, [number, number]>(); let moved = 0
    const down = (e: PointerEvent) => { c.setPointerCapture(e.pointerId); live.set(e.pointerId, [e.clientX, e.clientY]); if (live.size === 1) moved = 0 }
    const move = (e: PointerEvent) => {
      const a = live.get(e.pointerId); if (!a) return
      const two = [...live.entries()].find(([id]) => id !== e.pointerId)?.[1], g = goal.current
      if (two) { const r = c.getBoundingClientRect(), f = Math.hypot(e.clientX - two[0], e.clientY - two[1]) / (Math.hypot(a[0] - two[0], a[1] - two[1]) || 1); zoom(f, (e.clientX + two[0]) / 2 - r.left - r.width / 2, (e.clientY + two[1]) / 2 - r.top - r.height / 2); moved = 99 }
      else { const dx = e.clientX - a[0], dy = e.clientY - a[1]; moved += Math.abs(dx) + Math.abs(dy); g.x -= dx / g.k; g.y -= dy / g.k; now.current = { ...g }; draw.current() }
      live.set(e.pointerId, [e.clientX, e.clientY])
    }
    const up = (e: PointerEvent) => {
      if (!live.delete(e.pointerId) || moved > 6 || e.type === 'pointercancel') return
      const r = c.getBoundingClientRect(), v = now.current, x = (e.clientX - r.left - r.width / 2) / v.k + v.x, y = (e.clientY - r.top - r.height / 2) / v.k + v.y
      let best = 24 / v.k, hit = -1
      for (const i of latest.current.show ?? data.places.keys()) { const p = data.places[i], d = Math.hypot(p[1] - x, p[2] - y); if (d < best) { best = d; hit = i } }
      if (hit >= 0) latest.current.onPick?.(hit)
    }
    const twice = (e: MouseEvent) => { const r = c.getBoundingClientRect(); zoom(2, e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) }
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('dblclick', twice)
    return () => { c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); c.removeEventListener('dblclick', twice) }
  }, [data, still])
  const latest = useRef({ show, onPick }); latest.current = { show, onPick }

  return (
    <div className={cx('relative overflow-hidden', className)}>
      <canvas ref={el} role="img" aria-label={`Map of Dhaka with ${(show ?? data.places).length.toLocaleString('en-US')} places to eat`} className={cx('block size-full', !still && 'cursor-grab touch-none active:cursor-grabbing')} />
      {!still && <div className="absolute top-3 right-3 flex flex-col gap-2 md:top-4 md:right-4"><IconButton label="Zoom in" onClick={() => zoom(1.7)} className="shadow-card"><Plus className="size-5" /></IconButton><IconButton label="Zoom out" onClick={() => zoom(1 / 1.7)} className="shadow-card"><Minus className="size-5" /></IconButton><IconButton label="Show the whole city" onClick={() => fit(box)} className="shadow-card"><LocateFixed className="size-5" /></IconButton></div>}
    </div>
  )
}
