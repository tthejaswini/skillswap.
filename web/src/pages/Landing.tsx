import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { HeroDemo } from '../components/HeroDemo'
import { SkillChip } from '../components/SkillChip'
import { CountUp } from '../components/CountUp'
import type { SiteStats } from '../lib/types'

// The landing page is exactly one screen on desktop: everything else opens on its own page.
export default function Landing() {
  const { user } = useAuth()
  const [stats, setStats] = useState<SiteStats | null>(null)

  useEffect(() => {
    api.stats().then(setStats).catch(() => {})
  }, [])

  return (
    <section className="relative flex flex-1 flex-col overflow-hidden">
      <div className="dot-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[30rem] w-[64rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-400/30 via-brand-300/20 to-accent-400/30 blur-3xl" />

      <div className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 py-[2.5vh] sm:px-6 md:grid-cols-[1.1fr_1fr]">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-700 shadow-soft ring-1 ring-brand-100 dark:bg-slate-900 dark:text-brand-200 dark:ring-slate-800">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> Free skill exchange, powered by people
          </span>
          <h1 className="mt-[2.2vh] text-[clamp(2.25rem,6vh+0.25rem,4.5rem)] font-extrabold leading-[1.05] tracking-tight">
            Teach what you know.<br /><span className="gradient-text">Learn what you love.</span>
          </h1>
          <p className="mt-[2vh] max-w-xl text-[clamp(0.95rem,1.8vh+0.4rem,1.125rem)] leading-relaxed text-slate-600 dark:text-slate-400">
            Get paired with people who can teach what you want to learn and want to learn what you can teach. Chat, meet on video, grow together. No fees, just a fair swap.
          </p>
          <div className="mt-[3vh] flex flex-wrap gap-3 [&_.btn-lg]:[@media(max-height:760px)]:!px-5 [&_.btn-lg]:[@media(max-height:760px)]:!py-2.5 [&_.btn-lg]:[@media(max-height:760px)]:!text-sm">
            {user ? (
              <Link to="/dashboard" className="btn-primary btn-lg">Go to my dashboard</Link>
            ) : (
              <Link to="/register" className="btn-primary btn-lg">Get started, it’s free</Link>
            )}
            <Link to="/people" className="btn-secondary btn-lg">Browse people</Link>
            <Link to="/about" className="self-center px-1 text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">How it works <ArrowRight className="inline h-4 w-4" /></Link>
          </div>
        </div>

        <div className="relative mx-auto hidden w-full max-w-md animate-fade-up [animation-delay:150ms] md:block">
          <span aria-hidden="true" className="absolute -top-5 -left-4 z-10 animate-float"><SkillChip skill={{ id: 'c1', name: 'Guitar', category: 'Music' }} /></span>
          <span aria-hidden="true" className="absolute -bottom-4 -right-4 z-10 animate-float-slow"><SkillChip skill={{ id: 'c2', name: 'Python', category: 'Programming' }} /></span>
          <span aria-hidden="true" className="absolute -bottom-5 left-6 z-10 animate-float-slow"><SkillChip skill={{ id: 'c3', name: 'Spanish', category: 'Languages' }} /></span>
          <HeroDemo />
        </div>
      </div>

      {stats && (
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-[2vh] sm:px-6">
          <dl className="card grid grid-cols-2 divide-slate-200 sm:grid-cols-4 sm:divide-x dark:divide-slate-800">
            {([['People', stats.people], ['Skills to swap', stats.skills], ['Categories', stats.categories], ['Matches made', stats.matches]] as const).map(([label, n]) => (
              <div key={label} className="flex items-baseline justify-center gap-2 px-4 py-2.5">
                <dd className="font-display text-3xl font-extrabold gradient-text"><CountUp value={n} /></dd>
                <dt className="text-sm text-slate-500">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  )
}
