import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, MailCheck } from 'lucide-react'
import { shots } from '../data'
import { useStore } from '../lib/store'
import { btn, cx, Field, Photo, Tick } from '../components/ui'
import { Logo } from '../components/logo'

const brands = {
  Google: <svg viewBox="0 0 24 24" className="size-5"><path fill="#4285F4" d="M23 12.300c0-.8-.1-1.600-.2-2.300H12v4.400h6.200a5.300 5.300 0 0 1-2.300 3.500v2.900h3.700c2.200-2 3.400-5 3.400-8.500z" /><path fill="#34A853" d="M12 23.500c3.100 0 5.700-1 7.600-2.800l-3.700-2.900a7 7 0 0 1-10.500-3.700H1.600v3A11.500 11.500 0 0 0 12 23.500z" /><path fill="#FBBC05" d="M5.400 14.100a7 7 0 0 1 0-4.400v-3H1.600a11.500 11.500 0 0 0 0 10.400z" /><path fill="#EA4335" d="M12 5.100c1.700 0 3.200.6 4.400 1.700l3.300-3.300A11.500 11.500 0 0 0 1.600 6.700l3.800 3A6.800 6.800 0 0 1 12 5.100z" /></svg>,
  Facebook: <svg viewBox="0 0 24 24" className="size-5"><circle cx="12" cy="12" r="11.500" fill="#1877F2" /><path fill="#fff" d="M16 15l.5-3.300h-3.200V9.500c0-.9.4-1.800 1.900-1.800h1.500V4.900s-1.300-.2-2.600-.2c-2.700 0-4.400 1.600-4.400 4.500v2.500h-3V15h3v8.400a12 12 0 0 0 3.600 0V15z" /></svg>,
  Apple: <svg viewBox="0 0 24 24" className="size-5" fill="currentColor"><path d="M17.100 12.700c0-2.500 2-3.700 2.100-3.800a4.600 4.600 0 0 0-3.600-1.900c-1.500-.2-3 .9-3.700.9-.8 0-2-.9-3.200-.9a4.800 4.800 0 0 0-4 2.500c-1.800 3-.5 7.500 1.200 9.900.8 1.200 1.800 2.500 3.100 2.500 1.200-.1 1.700-.8 3.200-.8s1.900.8 3.200.8 2.200-1.200 3-2.400c1-1.400 1.300-2.700 1.400-2.800-.1 0-2.700-1-2.700-4zM14.700 5.300c.7-.8 1.100-2 1-3.100-1 0-2.200.7-2.900 1.500-.6.7-1.200 1.900-1 3 1.100.1 2.200-.6 2.900-1.400z" /></svg>,
}

const copy = {
  login: { title: 'Welcome back, hungry person', sub: 'Your saved kitchens and addresses are where you left them.', cta: 'Log in', photo: shots.kitchen, pos: 'object-[62%_50%]', line: 'Somebody is already cooking.' },
  signup: { title: 'Pull up a chair', sub: 'One account, nine kitchens, and ৳100 off your first order.', cta: 'Create account', photo: shots.table, pos: 'object-center', line: 'There is always room at this table.' },
  forgot: { title: 'Forgot it? Happens', sub: 'Tell us your email and we will send a link to set a new password.', cta: 'Send the link', photo: shots.handi, pos: 'object-[60%_50%]', line: 'Lids go missing too.' },
}

export default function Auth({ mode }: { mode: keyof typeof copy }) {
  const c = copy[mode]
  const go = useNavigate()
  const { say } = useStore()
  const [show, setShow] = useState(false)
  const [keep, setKeep] = useState(true)
  const [sent, setSent] = useState(false)
  const submit = (e: FormEvent) => { e.preventDefault(); if (mode === 'forgot') return setSent(true); say(mode === 'login' ? 'Welcome back' : 'Your account is ready'); go('/') }
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className={cx('on-dark relative h-[230px] overflow-hidden bg-ink text-white sm:h-[300px] lg:sticky lg:top-0 lg:h-dvh', mode === 'signup' && 'lg:order-2')}>
        <Photo key={c.photo} eager id={c.photo} alt="" sizes="(min-width:1024px) 55vw, 100vw" className={cx('page size-full', c.pos)} />
        <div className="absolute inset-0 bg-linear-to-t from-ink/85 to-transparent to-60%" />
        <p className="display absolute inset-x-6 bottom-12 max-w-[12ch] text-[34px] max-lg:max-w-none lg:inset-x-12 lg:text-[68px]">{c.line}</p>
        <Link to="/" aria-label="Back to home" className="absolute top-4 left-4 grid size-11 place-items-center rounded-full bg-white text-ink lg:hidden"><ArrowLeft className="size-5" /></Link>
      </div>
      <div className="relative flex flex-col rounded-t-[28px] bg-paper px-5 pt-7 pb-10 max-lg:-mt-7 sm:px-10 lg:rounded-none lg:px-12 lg:pt-10">
        <div className="hidden lg:block"><Logo /></div>
        <div key={mode} className="page m-auto w-full max-w-[440px] lg:py-8">
          {mode !== 'forgot' ? (
            <nav aria-label="Account" className="mb-7 grid grid-cols-2 rounded-ctl bg-[#efece6] p-1">{(['login', 'signup'] as const).map((m) => <Link key={m} to={`/${m}`} replace aria-current={m === mode ? 'page' : undefined} className={cx('grid min-h-11 place-items-center rounded-[11px] font-semibold transition', m === mode ? 'bg-white shadow-card' : 'text-ink-soft hover:text-ink')}>{copy[m].cta}</Link>)}</nav>
          ) : <Link to="/login" className="mb-6 inline-flex min-h-11 items-center gap-2 font-semibold hover:text-brand-deep"><ArrowLeft className="size-5" />Back to log in</Link>}
          {sent && mode === 'forgot' ? (
            <div role="status"><span className="grid size-16 place-items-center rounded-full bg-[#e6f5ee] text-leaf-deep"><MailCheck className="size-7" /></span><h1 className="display mt-5 text-[40px]">Check your inbox</h1><p className="mt-3 text-ink-soft">If that email has an account, a link is on its way. It works for 30 minutes.</p><Link to="/login" className={btn('dark', 'mt-7 w-full')}>Back to log in</Link></div>
          ) : <>
            <h1 className="display text-[38px] lg:text-[46px]">{c.title}</h1><p className="mt-3 text-ink-soft">{c.sub}</p>
            <form onSubmit={submit} className="mt-7 space-y-4">
              {mode === 'signup' && <Field label="Full name" placeholder="Samia Rahman" autoComplete="off" required />}
              <Field label="Email" type="email" placeholder="you@example.com" autoComplete="off" required />
              {mode === 'signup' && <Field label="Phone" type="tel" placeholder="01700 000 000" autoComplete="off" />}
              {mode !== 'forgot' && <div className="relative"><Field label="Password" type={show ? 'text' : 'password'} placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'} autoComplete="off" required hint={mode === 'login' && <Link to="/forgot" className="-my-2.5 py-2.5 font-semibold text-brand-deep underline-offset-4 hover:underline">Forgot password?</Link>} /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1.5 bottom-1 grid size-11 place-items-center text-mute hover:text-ink">{show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button></div>}
              {mode !== 'forgot' && <button type="button" role="checkbox" aria-checked={keep} onClick={() => setKeep(!keep)} className="flex min-h-11 items-center gap-3 text-left text-[15px]"><Tick on={keep} />{mode === 'login' ? 'Keep me logged in' : 'Send me offers now and then'}</button>}
              <button className={btn('primary', 'min-h-14 w-full text-[17px]')}>{c.cta}</button>
            </form>
            {mode !== 'forgot' && <>
              <p className="my-6 flex items-center gap-4 text-[15px] text-mute before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or continue with</p>
              <div className="grid grid-cols-3 gap-2">{Object.entries(brands).map(([n, svg]) => <button key={n} type="button" onClick={() => say(`${n} button, design only`)} className={btn('line', '!px-2 text-[15px]')}>{svg}<span className="max-[400px]:sr-only">{n}</span></button>)}</div>
            </>}
          </>}
        </div>
      </div>
    </main>
  )
}
