import { useReducedMotion } from 'motion/react'
import { Badge } from './logo'

/** Drawn map placeholder. Not a real street plan. */
const ROUTE = 'M250 640 L250 520 Q250 500 270 500 L430 500 Q450 500 450 480 L450 330 Q450 310 470 310 L690 310 Q710 310 710 290 L710 235'
export function MapArt({ className }: { className?: string }) {
  const still = useReducedMotion()
  const parks = [[60, 90, 150, 170], [500, 360, 170, 110], [760, 520, 170, 130]]
  return (
    <svg viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label="Map placeholder: the rider is between the kitchen and your home">
      <rect width="1000" height="800" fill="var(--map-land)" />
      <path d="M-20 700 C160 640 200 760 420 720 S760 740 1020 660 V820 H-20z" fill="var(--map-water)" />
      <g fill="var(--map-block)">{Array.from({ length: 70 }, (_, i) => { const c = i % 10, r = Math.floor(i / 10); const k = (i * 37) % 23; return <rect key={i} x={c * 104 - 14 + (k % 5) * 2} y={r * 96 - 22} width={58 + (k % 4) * 9} height={48 + (k % 3) * 9} rx="7" /> })}</g>
      {parks.map(([x, y, w, h]) => <g key={x}><rect x={x} y={y} width={w} height={h} rx="22" fill="var(--map-park)" />{[0.25, 0.55, 0.8].map((t, i) => <circle key={t} cx={x + w * t} cy={y + h * (0.35 + (i % 2) * 0.35)} r="13" fill="var(--map-tree)" />)}</g>)}
      <g stroke="var(--map-road)" fill="none" strokeLinecap="round"><g strokeWidth="26"><path d="M-20 500H1020M-20 310H1020M250-20V700M710-20V690M450-20V690" /></g><g strokeWidth="13"><path d="M-20 170H1020M-20 405H1020M-20 600H1020M120-20V690M350-20V690M580-20V690M850-20V690M-20 40 460 310" /></g></g>
      <path d={ROUTE} fill="none" stroke="var(--color-ink)" strokeOpacity=".32" strokeWidth="9" strokeDasharray="2 17" strokeLinecap="round" />
      <path d="M250 640 L250 520 Q250 500 270 500 L430 500 Q450 500 450 480 L450 400" fill="none" stroke="#ff6b35" strokeWidth="11" strokeLinecap="round" />
      <g transform="translate(250 640)"><circle r="31" fill="#fff" /><Badge x={-26} y={-26} width={52} height={52} /></g>
      <g transform="translate(710 235)"><path d="M0 8C-24-20-30-34-30-46a30 30 0 0 1 60 0c0 12-6 26-30 54z" fill="var(--color-ink)" /><path d="M-13-44 0-56 13-44V-31H-13z" fill="var(--color-paper)" /></g>
      <g transform="translate(450 400)">
        {!still && <animateMotion dur="26s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.9;1" calcMode="linear" path="M0 30 L0 -70" />}
        <circle className="pulse-ring" r="42" fill="#ff6b35" /><circle r="31" fill="#fff" /><circle r="26" fill="#ff6b35" />
        <g transform="translate(-15 -15) scale(1.25)" fill="none" stroke="#202124" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18.500" cy="17.500" r="3.500" /><circle cx="5.500" cy="17.500" r="3.500" /><circle cx="15" cy="5" r="1" /><path d="M12 17.500V14l-3-3 4-3 2 3h2" /></g>
      </g>
    </svg>
  )
}
