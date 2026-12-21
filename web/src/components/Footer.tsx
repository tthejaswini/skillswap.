import { ArrowLeft, ArrowUp, ArrowUpRight, Compass, Handshake, Heart, Mail, MessageCircle, Search, Sparkles, UserRound, Video, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

// When served under theja.win/projects/skillswap/, offer a way back to the portfolio.
const HOSTED = import.meta.env.BASE_URL !== '/'
const PROJECTS_URL = 'https://theja.win/projects/'

type Item = { to: string; label: string; Icon: LucideIcon }

function FooterLink({ to, label, Icon }: Item) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2 text-sm text-slate-600 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400">
      <Icon className="h-4 w-4 text-slate-400 transition group-hover:text-brand-500" aria-hidden="true" />
      <span className="relative after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-0 after:bg-current after:transition-all group-hover:after:w-full">{label}</span>
    </Link>
  )
}

function Column({ title, items }: { title: string; items: Item[] }) {
  return (
    <nav aria-label={title}>
      <p className="text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-slate-100">{title}</p>
      <ul className="mt-4 space-y-3">{items.map((i) => <li key={i.label}><FooterLink {...i} /></li>)}</ul>
    </nav>
  )
}

export function Footer() {
  const { user } = useAuth()
  const product: Item[] = [
    { to: '/people', label: 'Explore people', Icon: Search },
    { to: user ? '/discover' : '/register', label: user ? 'Discover' : 'Get started', Icon: Compass },
    { to: user ? '/matches' : '/about', label: user ? 'My matches' : 'How it works', Icon: user ? MessageCircle : Sparkles },
  ]
  const company: Item[] = [
    { to: '/about', label: 'How it works', Icon: Sparkles },
    { to: '/about/features', label: 'Features & FAQ', Icon: Handshake },
    { to: '/contact', label: 'Contact', Icon: Mail },
  ]
  const account: Item[] = user
    ? [{ to: '/dashboard', label: 'Dashboard', Icon: Compass }, { to: '/profile', label: 'My profile', Icon: UserRound }, { to: '/sessions', label: 'Sessions', Icon: Video }]
    : [{ to: '/login', label: 'Log in', Icon: UserRound }, { to: '/register', label: 'Create account', Icon: Sparkles }]

  return (
    <footer className="relative overflow-hidden border-t border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-900/40">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-brand-500/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <p className="max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">Teach what you know, learn what you love. A free skill exchange powered by people.</p>
          <Link to={user ? '/discover' : '/register'} className="btn-primary mt-6 !py-2 text-sm">
            {user ? 'Find a swap' : 'Join for free'} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <Column title="Product" items={product} />
        <Column title="Company" items={company} />
        <Column title="Account" items={account} />
      </div>
      <div className="relative border-t border-slate-200 dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-slate-500 sm:px-6">
          <p className="flex items-center gap-1.5">© {new Date().getFullYear()} SkillSwap · Made with <Heart className="h-3.5 w-3.5 fill-accent-500 text-accent-500" aria-label="love" /> for learners</p>
          {HOSTED && (
            <a href={PROJECTS_URL} className="inline-flex items-center gap-1.5 font-semibold text-slate-600 transition hover:text-brand-600 dark:text-slate-400">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> All projects on theja.win
            </a>
          )}
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 font-semibold text-slate-600 transition hover:border-brand-300 hover:text-brand-600 dark:border-slate-700 dark:text-slate-400">
            Back to top <ArrowUp className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}

/** Compact footer for pages that fit one window: brand on the left, clear links on the right. */
export function FooterSlim() {
  const link = 'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-sm font-semibold sm:px-3 sm:text-[15px] text-slate-700 transition hover:bg-brand-50 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-300'
  return (
    <footer className="h-16 border-t border-slate-200 bg-white/70 dark:border-slate-800 dark:bg-slate-900/50">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-center gap-1 px-2 sm:gap-4 sm:px-6">
        <nav className="flex items-center gap-1" aria-label="Footer">
          <Link to="/about" className={link}><Sparkles className="h-4 w-4" aria-hidden="true" />How it works</Link>
          <Link to="/people" className={link}><Search className="h-4 w-4" aria-hidden="true" />Explore</Link>
          <Link to="/contact" className={link}><Mail className="h-4 w-4" aria-hidden="true" />Contact</Link>
          {HOSTED && <a href={PROJECTS_URL} className={link}><ArrowLeft className="h-4 w-4" aria-hidden="true" />Projects</a>}
        </nav>
      </div>
    </footer>
  )
}
