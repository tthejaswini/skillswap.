import { AskBox } from '../components/AskBox'
import { MeetScene } from '../components/Illustrations'
import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Gift, Handshake, MessageCircle, PenLine, ShieldCheck, Sparkles, Star, Target, Video, type LucideIcon } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

// "About" is three short screens, each fits one window. A stepper at the bottom moves between them.
const SCREENS = [
  { to: '/about', label: 'How it works' },
  { to: '/about/features', label: 'Features & FAQ' },
  { to: '/about/join', label: 'Get started' },
]

function Shell({ step, children }: { step: 0 | 1 | 2; children: ReactNode }) {
  const prev = SCREENS[step - 1]
  const next = SCREENS[step + 1]
  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-[2.5vh] sm:px-6">{children}</div>
      <nav aria-label="About sections" className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pb-[2.5vh] sm:px-6">
        {prev ? <Link to={prev.to} className="btn-ghost !px-3 !py-2"><ArrowLeft className="h-4 w-4" /> {prev.label}</Link> : <span className="w-32" />}
        <ol className="flex items-center gap-2">
          {SCREENS.map((s, i) => (
            <li key={s.to}>
              <NavLink to={s.to} end aria-label={`${i + 1}. ${s.label}`} className={`block h-2.5 rounded-full transition-all ${i === step ? 'w-8 bg-brand-600' : 'w-2.5 bg-slate-300 hover:bg-brand-300 dark:bg-slate-700'}`} />
            </li>
          ))}
        </ol>
        {next ? <Link to={next.to} className="btn-secondary !py-2">{next.label} <ArrowRight className="h-4 w-4" /></Link> : <span className="w-32" />}
      </nav>
    </div>
  )
}

const IconTile = ({ Icon, className = '' }: { Icon: LucideIcon; className?: string }) => (
  <span className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm ${className}`}><Icon className="h-1/2 w-1/2" aria-hidden="true" /></span>
)

/* 1. HOW IT WORKS */
const steps: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: PenLine, title: 'Tell us your skills', text: 'List what you can teach and what you want to learn. Casual or specific, it’s up to you.' },
  { Icon: Target, title: 'Find your fit', text: 'We rank people by how well your skills line up, and show you exactly what each of you could offer.' },
  { Icon: Handshake, title: 'Match and swap', text: 'When you both say yes you can chat, plan a session, and meet on video. Then rate each other.' },
]

export function AboutHow() {
  return (
    <Shell step={0}>
      <div className="text-center">
        <p className="eyebrow">How it works</p>
        <h1 className="mt-2 text-[clamp(2rem,5vh+0.5rem,3.25rem)] font-extrabold leading-tight tracking-tight">Everyone is a teacher <span className="gradient-text">and a student</span></h1>
        <p className="mx-auto mt-[2vh] max-w-2xl text-[clamp(0.95rem,1.8vh+0.4rem,1.125rem)] text-slate-600 dark:text-slate-400">
          SkillSwap is a peer-to-peer platform. You share what you know, learn what you want, and nobody pays a fee. It’s just people learning from each other.
        </p>
      </div>
      <div className="relative mt-[5vh] grid gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s.title} className="card card-hover animate-fade-up p-6" style={{ animationDelay: `${i * 90}ms` }}>
            <div className="flex items-center justify-between">
              <IconTile Icon={s.Icon} className="h-12 w-12" />
              <span className="font-display text-4xl font-extrabold text-slate-200 dark:text-slate-800">0{i + 1}</span>
            </div>
            <h2 className="mt-4 text-xl font-bold">{s.title}</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">{s.text}</p>
          </div>
        ))}
      </div>
    </Shell>
  )
}

/* 2. FEATURES + FAQ */
const features: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: Sparkles, title: 'Smart matching', text: 'Two-way swaps rank first, so you always teach and learn something.' },
  { Icon: MessageCircle, title: 'Built-in chat', text: 'Message your matches in the app, with read receipts.' },
  { Icon: Video, title: 'Video-call ready', text: 'Add a Google Meet, Zoom or any link and join in one click.' },
  { Icon: Star, title: 'Ratings & reviews', text: 'Build trust with honest reviews after every session.' },
  { Icon: ShieldCheck, title: 'Privacy first', text: 'Your email is only shared with people you’ve matched with.' },
  { Icon: Gift, title: 'Free, always', text: 'No fees. Your time and knowledge are the currency.' },
]

const faqs = [
  { q: 'Is SkillSwap really free?', a: 'Yes. You trade knowledge, not money. There are no fees or subscriptions.' },
  { q: 'Who can see my email?', a: 'Only people you have matched with. It never appears on your public profile or in search.' },
  { q: 'I’m a beginner. Can I still teach?', a: 'Absolutely. Pick skills you can comfortably explain to someone starting out.' },
  { q: 'How do the video calls work?', a: 'When you plan a session, add a Google Meet, Zoom or any https link. Both of you get a Join button.' },
]

export function AboutFeatures() {
  return (
    <Shell step={1}>
      <div className="grid items-start gap-8 lg:grid-cols-[1.35fr_1fr]">
        <section aria-labelledby="features-h">
          <p className="eyebrow">Features</p>
          <h1 id="features-h" className="mt-2 text-[clamp(1.5rem,3.2vh+0.5rem,2.25rem)] font-extrabold leading-tight tracking-tight">Everything you need to learn from each other</h1>
          <div className="mt-[2.4vh] grid gap-3 sm:grid-cols-2 [@media(max-height:700px)]:gap-2">
            {features.map((f, i) => (
              <div key={f.title} className="card animate-fade-up flex gap-3 p-3.5 [@media(max-height:700px)]:p-3" style={{ animationDelay: `${i * 60}ms` }}>
                <IconTile Icon={f.Icon} className="h-10 w-10 shrink-0" />
                <div>
                  <h2 className="font-bold leading-tight">{f.title}</h2>
                  <p className="mt-1 text-sm leading-snug text-slate-600 dark:text-slate-400 [@media(max-height:700px)]:text-[13px]">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="faq-h">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-h" className="mt-2 text-[clamp(1.6rem,3.6vh+0.5rem,2.25rem)] font-extrabold leading-tight tracking-tight">Good questions</h2>
          <div className="mt-[2.4vh] space-y-2.5 [@media(max-height:700px)]:space-y-1.5">
            {faqs.map((f) => (
              <details key={f.q} className="card group px-4 py-3 open:shadow-lift [@media(max-height:700px)]:py-2">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
                  {f.q}
                  <span className="text-xl leading-none text-brand-600 transition group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{f.a}</p>
              </details>
            ))}
          </div>
          <AskBox />
        </section>
      </div>
    </Shell>
  )
}

/* 3. GET STARTED */
export function AboutJoin() {
  const { user } = useAuth()
  return (
    <Shell step={2}>
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 px-6 py-[6vh] text-center text-white sm:px-14 md:grid md:grid-cols-[1.2fr_1fr] md:items-center md:gap-8 md:text-left">
        <div>
        <div className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full bg-accent-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-10 h-64 w-64 rounded-full bg-brand-300/30 blur-3xl" />
        <p className="relative text-xs font-bold uppercase tracking-[0.16em] text-brand-200">Get started</p>
        <h1 className="relative mt-2 text-[clamp(1.9rem,5vh+0.5rem,3rem)] font-extrabold tracking-tight">Ready to trade a skill?</h1>
        <p className="relative mx-auto mt-3 max-w-md text-brand-100 md:mx-0">Create your profile in a minute and see who you match with today.</p>
        <div className="relative mt-[4vh] flex flex-wrap justify-center gap-3 md:justify-start">
          <Link to={user ? '/dashboard' : '/register'} className="btn-accent btn-lg">{user ? 'Go to my dashboard' : 'Create my profile'}</Link>
          <Link to="/people" className="btn btn-lg bg-white/15 text-white hover:bg-white/25">Browse people</Link>
        </div>
        </div>
        <MeetScene className="relative mx-auto hidden w-full max-w-xs md:block [@media(max-height:700px)]:max-w-[14rem]" />
      </div>
    </Shell>
  )
}
