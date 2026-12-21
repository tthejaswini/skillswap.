import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { HeroDemo } from '../components/HeroDemo'

// The landing page is exactly one screen on desktop: everything else opens on its own page.
export default function Landing() {
  const { user } = useAuth()
  return (
    <section className="relative flex flex-1 flex-col overflow-hidden">
      <div className="dot-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="pointer-events-none absolute -top-32 left-1/2 animate-float-slow h-[30rem] w-[64rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-400/30 via-brand-300/20 to-accent-400/30 blur-3xl" />

      <div className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 py-6 md:py-[1vh] sm:px-6 md:grid-cols-[1.35fr_1fr]">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-700 shadow-soft ring-1 ring-brand-100 dark:bg-slate-900 dark:text-brand-200 dark:ring-slate-800">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> Free skill exchange, powered by people
          </span>
          <h1 className="mt-[2.2vh] text-[clamp(2.1rem,min(6.6vh+0.25rem,10.5vw),4.75rem)] font-extrabold leading-[1.05] tracking-tight">
            Teach what you know.<br /><span className="gradient-text">Learn what you love.</span>
          </h1>
          <p className="mt-[2vh] max-w-xl text-[clamp(1rem,min(2.1vh+0.4rem,4.3vw),1.3rem)] leading-relaxed text-slate-600 dark:text-slate-400">
            Find people who can teach the skills you want to learn, and who want to learn the skills you can share. Chat, meet on video and grow together. No fees, just a fair swap.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 md:mt-[3vh] [&>a]:flex-1 [&>a]:whitespace-nowrap [&>a]:!px-3 sm:[&>a]:flex-none sm:[&>a]:!px-6 [&_.btn-lg]:[@media(max-height:760px)]:!px-5 [&_.btn-lg]:[@media(max-height:760px)]:!py-2.5 [&_.btn-lg]:[@media(max-height:760px)]:!text-sm">
            {user ? (
              <Link to="/dashboard" className="btn-primary btn-lg">Go to my dashboard</Link>
            ) : (
              <Link to="/register" className="btn-primary btn-lg">Get started, it’s free</Link>
            )}
            <Link to="/people" className="btn-secondary btn-lg">Browse people</Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md animate-fade-up [animation-delay:150ms] [@media(max-height:560px)]:hidden">
          <HeroDemo />
        </div>
      </div>

    </section>
  )
}
