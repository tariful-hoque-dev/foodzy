import { calm } from './theme'

/** Throws a round plate from a button to the visible cart button, with a streak that stretches with its speed. */
export function flyToCart(from: Element, photo: string) {
  const cart = [...document.querySelectorAll('[data-cart]')].find((el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')
  if (!cart || calm()) return
  const a = from.getBoundingClientRect(), b = cart.getBoundingClientRect()
  const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2
  const mx = (x0 + x1) / 2 + (y1 - y0) * 0.22, my = Math.min(y0, y1) - 70
  const at = (t: number) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1]
  const box = document.createElement('div'), tail = document.createElement('i'), plate = document.createElement('img')
  box.className = 'fly'; box.setAttribute('aria-hidden', 'true'); plate.alt = ''
  plate.src = `https://images.unsplash.com/photo-${photo}?auto=format&fit=crop&w=160&h=160&q=70`
  box.append(tail, plate); document.body.append(box)
  const N = 24, path: Keyframe[] = [], stretch: Keyframe[] = []
  for (let i = 0; i <= N; i++) {
    const u = i / N, t = u < 0.22 ? -0.05 * Math.sin((u / 0.22) * Math.PI) : ((u - 0.22) / 0.78) ** 2.3 // a short wind-up, then it goes
    const [x, y] = at(t), [px, py] = at(Math.max(-0.05, t - 0.09))
    path.push({ transform: `translate(${x}px,${y}px) scale(${1.1 - 0.62 * Math.max(0, t)})` })
    stretch.push({ transform: `rotate(${Math.atan2(y - py, x - px)}rad) scaleX(${u < 0.22 ? 0 : Math.hypot(x - px, y - py) / 100})` })
  }
  tail.animate(stretch, 620)
  plate.animate([{ transform: 'translate(-50%,-50%) rotate(0)' }, { transform: 'translate(-50%,-50%) rotate(720deg)' }], 620)
  const done = () => { box.remove(); cart.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(.95)' }, { transform: 'scale(1)' }], { duration: 340, easing: 'ease-out' }) }
  box.animate(path, 620).finished.then(done, done)
}
