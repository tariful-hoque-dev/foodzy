import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, MailCheck } from 'lucide-react'
import { plates, restaurants } from '../data'
import { useStore } from '../lib/store'
import { btn, cx, Field, isEmail, isPhone, Plate, ThemeButton, Tick } from '../components/ui'
import { Toast } from '../components/shell'
import { Logo } from '../components/logo'

const brands = {
  Google: <svg viewBox="0 0 24 24" className="size-5"><path fill="#4285F4" d="M23 12.300c0-.8-.1-1.600-.2-2.300H12v4.400h6.200a5.300 5.300 0 0 1-2.300 3.500v2.900h3.700c2.200-2 3.400-5 3.400-8.500z" /><path fill="#34A853" d="M12 23.500c3.100 0 5.700-1 7.600-2.800l-3.700-2.900a7 7 0 0 1-10.500-3.700H1.600v3A11.500 11.500 0 0 0 12 23.500z" /><path fill="#FBBC05" d="M5.400 14.100a7 7 0 0 1 0-4.400v-3H1.600a11.500 11.500 0 0 0 0 10.400z" /><path fill="#EA4335" d="M12 5.100c1.700 0 3.200.6 4.400 1.700l3.300-3.300A11.500 11.500 0 0 0 1.600 6.700l3.800 3A6.800 6.800 0 0 1 12 5.100z" /></svg>,
  Facebook: <svg viewBox="0 0 24 24" className="size-5"><circle cx="12" cy="12" r="11.500" fill="#1877F2" /><path fill="#fff" d="M16 15l.5-3.300h-3.200V9.500c0-.9.4-1.800 1.900-1.800h1.500V4.900s-1.300-.2-2.600-.2c-2.700 0-4.400 1.600-4.400 4.500v2.500h-3V15h3v8.400a12 12 0 0 0 3.600 0V15z" /></svg>,
  Apple: <svg viewBox="0 0 24 24" className="size-5" fill="currentColor"><path d="M17.100 12.700c0-2.500 2-3.700 2.100-3.800a4.600 4.600 0 0 0-3.600-1.900c-1.500-.2-3 .9-3.700.9-.8 0-2-.9-3.200-.9a4.800 4.800 0 0 0-4 2.500c-1.800 3-.5 7.500 1.200 9.900.8 1.200 1.800 2.500 3.100 2.500 1.200-.1 1.700-.8 3.200-.8s1.900.8 3.200.8 2.200-1.200 3-2.400c1-1.400 1.300-2.700 1.400-2.800-.1 0-2.700-1-2.700-4zM14.700 5.300c.7-.8 1.100-2 1-3.100-1 0-2.200.7-2.900 1.500-.6.7-1.200 1.900-1 3 1.100.1 2.200-.6 2.900-1.400z" /></svg>,
}

const copy = {
  login: { title: 'Welcome back', sub: 'Your favourites and addresses are where you left them.', cta: 'Log in', shot: plates.ramen, line: '' },
  signup: { title: 'Pull up a chair', sub: `One account for all ${restaurants.length} restaurants.`, cta: 'Create account', shot: plates.pizza, line: 'There is always\none more slice.' },
  forgot: { title: 'Forgot it? Happens', sub: 'Tell us your email and we will send a link to set a new password.', cta: 'Send the link', shot: plates.bowl, line: 'Take a breath.\nHave some salad.' },
}
const isLong = (v: string) => (v.length < 8 ? `${8 - v.length} more ${v.length === 7 ? 'character' : 'characters'} needed.` : undefined)

export default function Auth({ mode }: { mode: keyof typeof copy }) {
  const c = copy[mode]
  const go = useNavigate()
  const { say, setSignedIn } = useStore()
  const [show, setShow] = useState(false)
  const [keep, setKeep] = useState(true)
  const [sent, setSent] = useState(false)
  const [pass, setPass] = useState('')
  useEffect(() => { document.title = `${{ login: 'Log in', signup: 'Sign up', forgot: 'New password' }[mode]} | FOODZY`; window.scrollTo({ top: 0, behavior: 'instant' }) }, [mode])
  const strength = Math.min(4, [pass.length >= 8, /[A-Z]/.test(pass), /\d/.test(pass), /[^\w\s]/.test(pass)].filter(Boolean).length)
  const submit = (e: FormEvent) => { e.preventDefault(); if (mode === 'forgot') return setSent(true); setSignedIn(true); say(mode === 'login' ? 'Welcome back' : 'Your account is ready'); go('/') }
  return (
    <main className="relative grid min-h-dvh lg:grid-cols-[1.08fr_1fr]">
      <ThemeButton className="!absolute top-5 right-5 z-20 shadow-card" />
      <div className={cx('relative h-[230px] overflow-hidden bg-hero lg:sticky lg:top-0 lg:h-dvh', mode === 'signup' && 'lg:order-2')}>
        <div aria-hidden="true" className="checker absolute -right-28 -bottom-24 size-[330px] rotate-[14deg] bg-cream shadow-lift [--a:var(--color-check)] [--s:22px] lg:right-[-8%] lg:-bottom-[16%] lg:size-[min(56vw,88dvh)] lg:[--s:36px]" />
        <div key={mode} className="page absolute -right-20 -bottom-20 size-[270px] rounded-full shadow-[0_30px_60px_-15px_rgb(60_20_0/.55)] lg:-right-[6%] lg:-bottom-[14%] lg:size-[min(50vw,80dvh)]"><Plate eager shot={c.shot} size={760} className="size-full" /></div>
        <div className="absolute inset-x-5 top-5 lg:inset-x-12 lg:top-11"><Link to="/" aria-label="Back to home" className="mb-5 grid size-11 place-items-center rounded-full bg-card transition hover:bg-cream lg:mb-9"><ArrowLeft className="size-5" /></Link>
          <p className="display text-[26px] max-lg:whitespace-pre-line lg:max-w-[12ch] lg:text-[clamp(44px,4.6vw,72px)]">{mode === 'login' ? <>Good Food.<br />Great Moments.</> : c.line}</p></div>
      </div>
      <div className="relative flex flex-col rounded-t-[32px] bg-paper px-5 pt-7 pb-10 max-lg:-mt-7 sm:px-10 lg:rounded-none lg:px-12 lg:pt-10">
        <div className="max-lg:hidden"><Logo /></div>
        <div key={mode} className="page m-auto w-full max-w-[440px] lg:py-8">
          {mode !== 'forgot' ? (
            <nav aria-label="Account" className="mb-8 grid grid-cols-2 rounded-full bg-well p-1">{(['login', 'signup'] as const).map((m) => <Link key={m} to={`/${m}`} replace aria-current={m === mode ? 'page' : undefined} className={cx('grid min-h-12 place-items-center rounded-full font-semibold transition', m === mode ? 'bg-card shadow-card' : 'text-ink-soft hover:text-ink')}>{m === 'login' ? 'Log in' : 'Sign up'}</Link>)}</nav>
          ) : <Link to="/login" className="mb-6 inline-flex min-h-11 items-center gap-2 font-semibold hover:text-brand-deep"><ArrowLeft className="size-5" />Back to log in</Link>}
          {sent && mode === 'forgot' ? (
            <div role="status"><span className="grid size-16 place-items-center rounded-full bg-leaf-soft text-leaf-ink"><MailCheck className="size-7" /></span><h1 className="display mt-5 text-[34px]">Check your inbox</h1><p className="mt-3 text-ink-soft">If that email has an account, a link is on its way. It works for 30 minutes.</p><p className="mt-2 text-sm text-mute">Design preview: no email was sent.</p><Link to="/login" className={btn('dark', 'mt-7 w-full')}>Back to log in</Link></div>
          ) : <>
            <h1 className="display text-[34px] lg:text-[42px]">{c.title}</h1><p className="mt-3 text-ink-soft">{c.sub}</p>
            <form onSubmit={submit} className="mt-7 space-y-4">
              {mode === 'signup' && <Field label="Full name" placeholder="Your full name" autoComplete="off" required />}
              <Field label="Email" type="email" placeholder="you@example.com" autoComplete="off" required check={isEmail} />
              {mode === 'signup' && <Field label="Phone" type="tel" placeholder="01700 000 000" autoComplete="off" check={isPhone} />}
              {mode !== 'forgot' && <div className="relative"><Field label="Password" type={show ? 'text' : 'password'} placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'} autoComplete="off" required minLength={mode === 'signup' ? 8 : undefined} check={mode === 'signup' ? isLong : undefined} onChange={(e) => setPass(e.target.value)} hint={mode === 'login' && <Link to="/forgot" className="-my-2.5 py-2.5 font-semibold text-brand-deep underline-offset-4 hover:underline">Forgot password?</Link>} /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute top-[34px] right-1.5 grid size-11 place-items-center rounded-full bg-card text-mute hover:text-ink">{show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>
                {mode === 'signup' && pass && <div className="mt-2.5 flex items-center gap-1.5" role="status">{[1, 2, 3, 4].map((n) => <span key={n} className={cx('h-1.5 flex-1 rounded-full transition', n <= strength ? (strength < 3 ? 'bg-brand' : 'bg-leaf') : 'bg-line')} />)}<span className="ml-2 w-14 text-right text-sm font-semibold">{['Weak', 'Weak', 'Fair', 'Good', 'Strong'][strength]}</span></div>}</div>}
              {mode !== 'forgot' && <button type="button" role="checkbox" aria-checked={keep} onClick={() => setKeep(!keep)} className="flex min-h-11 items-center gap-3 text-left text-[15px]"><Tick on={keep} />{mode === 'login' ? 'Keep me logged in' : 'Send me offers now and then'}</button>}
              <button className={btn('primary', 'min-h-14 w-full text-[17px]')}>{c.cta}</button>
            </form>
            {mode !== 'forgot' && <>
              <p className="my-6 flex items-center gap-4 text-[15px] text-mute before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or continue with</p>
              <div className="grid grid-cols-3 gap-2">{Object.entries(brands).map(([n, svg]) => <button key={n} type="button" onClick={() => say(`${n} button, design only`)} className={btn('line', '!px-2 text-[15px]')}>{svg}<span className="max-[400px]:sr-only">{n}</span></button>)}</div>
              <p className="mt-7 text-center text-sm text-mute">Design preview. Nothing you type is sent or saved.</p>
            </>}
          </>}
        </div>
      </div>
      <Toast />
    </main>
  )
}
