import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { Avatar } from '../components/Avatar'
import { SkillChip } from '../components/SkillChip'
import { PersonCard } from '../components/PersonCard'
import { CountUp } from '../components/CountUp'
import { categoryStyle } from '../lib/categories'
import type { DirectoryPerson, SiteStats, Skill } from '../lib/types'

const steps = [
  { icon: '✍️', title: 'Tell us your skills', text: 'List what you can teach and what you want to learn. Casual or specific, it’s up to you.' },
  { icon: '🎯', title: 'Find your fit', text: 'We rank people by how well your skills line up, and show you exactly what each of you could offer.' },
  { icon: '🤝', title: 'Match and swap', text: 'When you both say yes you can chat, plan a session, and meet on video. Then rate each other.' },
]

const features = [
  { icon: '🧠', title: 'Smart matching', text: 'Two-way swaps rank first, so you always teach and learn something.' },
  { icon: '💬', title: 'Built-in chat', text: 'Message your matches right in the app, with read receipts.' },
  { icon: '📹', title: 'Video-call ready', text: 'Add a Google Meet, Zoom or any link to a session and join in one click.' },
  { icon: '⭐', title: 'Ratings & reviews', text: 'Build trust with honest reviews after every session.' },
  { icon: '🔒', title: 'Privacy first', text: 'Your email is only shared with people you’ve matched with.' },
  { icon: '🆓', title: 'Free, always', text: 'No fees. Your time and knowledge are the currency.' },
]

const faqs = [
  { q: 'Is SkillSwap really free?', a: 'Yes. You trade knowledge, not money. There are no fees or subscriptions.' },
  { q: 'Who can see my email?', a: 'Only people you have matched with. It never appears on your public profile or in search.' },
  { q: 'I’m a beginner. Can I still teach?', a: 'Absolutely. Pick skills you can comfortably explain to someone starting out. Everyone knows something worth sharing.' },
  { q: 'How do the video calls work?', a: 'When you plan a session, add a Google Meet, Zoom or any https link. Both of you get a one-click Join button.' },
]

export default function Landing() {
  const { user } = useAuth()
  const [stats, setStats] = useState<SiteStats | null>(null)
  const [skills, setSkills] = useState<Skill[]>([])
  const [people, setPeople] = useState<DirectoryPerson[]>([])

  useEffect(() => {
    api.stats().then(setStats).catch(() => {})
    api.skills().then((r) => setSkills(r.skills)).catch(() => {})
    api.people({ limit: 6 }).then((r) => setPeople(r.people)).catch(() => {})
  }, [])

  const categories = [...new Set(skills.map((s) => s.category))].sort()
  const countIn = (c: string) => skills.filter((s) => s.category === c).length

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="dot-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="pointer-events-none absolute -top-32 left-1/2 h-[30rem] w-[64rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-400/30 via-brand-300/20 to-accent-400/30 blur-3xl" />
        <div className="page relative grid items-center gap-14 py-16 md:grid-cols-[1.1fr_1fr] md:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-700 shadow-soft ring-1 ring-brand-100 dark:bg-slate-900 dark:text-brand-200 dark:ring-slate-800">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> Free skill exchange, powered by people
            </span>
            <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Teach what you know.<br /><span className="gradient-text">Learn what you love.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-slate-600 dark:text-slate-400">
              SkillSwap pairs you with people who can teach what you want to learn, and want to learn what you can teach. Chat, meet on video, and grow together. No fees, just a fair swap.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              {user ? (
                <Link to="/dashboard" className="btn-primary btn-lg">Go to my dashboard</Link>
              ) : (
                <>
                  <Link to="/register" className="btn-primary btn-lg">Get started, it’s free</Link>
                  <Link to="/people" className="btn-secondary btn-lg">Browse people</Link>
                </>
              )}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-sm animate-fade-up [animation-delay:150ms]" aria-hidden="true">
            <span className="absolute -left-1 -top-6 z-10 animate-float sm:-left-6"><SkillChip skill={{ id: 'c1', name: 'Guitar 🎸', category: 'Music' }} /></span>
            <span className="absolute right-0 top-1/2 z-10 animate-float-slow sm:-right-8"><SkillChip skill={{ id: 'c2', name: 'Python 🐍', category: 'Programming' }} /></span>
            <span className="absolute -bottom-6 left-4 z-10 animate-float-slow"><SkillChip skill={{ id: 'c3', name: 'Spanish 🇪🇸', category: 'Languages' }} /></span>
            <span className="absolute -bottom-4 right-0 z-10 animate-float sm:-right-8"><SkillChip skill={{ id: 'c4', name: 'Yoga 🧘', category: 'Health' }} /></span>
            <div className="card absolute inset-0 rotate-3 opacity-60" />
            <div className="card relative -rotate-2 p-6 shadow-lift">
              <div className="flex items-center gap-4">
                <Avatar name="Diya Singh" size="lg" />
                <div>
                  <p className="text-lg font-bold">Diya Singh</p>
                  <p className="text-sm text-slate-500">@diya_s · ★ 4.9</p>
                </div>
                <span className="ml-auto rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">Two-way swap</span>
              </div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">She can teach you</p>
              <div className="mt-2 flex gap-2"><SkillChip skill={{ id: 'a', name: 'Guitar', category: 'Music' }} /><SkillChip skill={{ id: 'b', name: 'Music Theory', category: 'Music' }} /></div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">You can teach her</p>
              <div className="mt-2"><SkillChip skill={{ id: 'c', name: 'Python', category: 'Programming' }} /></div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <span className="btn-secondary pointer-events-none !py-2.5">✕ Pass</span>
                <span className="btn-primary pointer-events-none !py-2.5">♥ Connect</span>
              </div>
            </div>
          </div>
        </div>

        {/* LIVE NUMBERS */}
        {stats && (
          <div className="page relative !py-0 pb-14">
            <dl className="card grid grid-cols-2 divide-slate-200 p-2 sm:grid-cols-4 sm:divide-x dark:divide-slate-800">
              {[
                ['People', stats.people],
                ['Skills to swap', stats.skills],
                ['Categories', stats.categories],
                ['Matches made', stats.matches],
              ].map(([label, n]) => (
                <div key={label as string} className="px-4 py-5 text-center">
                  <dd className="font-display text-4xl font-extrabold gradient-text"><CountUp value={n as number} /></dd>
                  <dt className="mt-1 text-sm text-slate-500">{label}</dt>
                </div>
              ))}
            </dl>
          </div>
        )}
      </section>

      {/* CATEGORIES */}
      {categories.length > 0 && (
        <section className="page">
          <p className="eyebrow text-center">Browse</p>
          <h2 className="mt-2 text-center text-3xl font-extrabold tracking-tight sm:text-4xl">What do you want to learn?</h2>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((c) => {
              const st = categoryStyle(c)
              return (
                <Link key={c} to={`/people?category=${encodeURIComponent(c)}`} className="card card-hover group relative overflow-hidden p-5">
                  <span className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-15 transition group-hover:scale-125 group-hover:opacity-25 ${st.from} ${st.to}`} />
                  <span className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-2xl shadow-sm ${st.from} ${st.to}`}>{st.icon}</span>
                  <h3 className="mt-4 font-bold leading-tight">{c}</h3>
                  <p className="text-sm text-slate-500">{countIn(c)} skills</p>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* HOW IT WORKS */}
      <section className="page">
        <p className="eyebrow text-center">How it works</p>
        <h2 className="mt-2 text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Three steps to your first swap</h2>
        <div className="relative mt-12 grid gap-6 md:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-9 hidden border-t-2 border-dashed border-brand-200 md:block dark:border-slate-700" aria-hidden="true" />
          {steps.map((s, i) => (
            <div key={s.title} className="relative text-center">
              <span className="relative mx-auto flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-2xl bg-white text-3xl shadow-lift ring-1 ring-brand-100 dark:bg-slate-900 dark:ring-slate-800">
                {s.icon}
                <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">{i + 1}</span>
              </span>
              <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-slate-600 dark:text-slate-400">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PEOPLE */}
      {people.length > 0 && (
        <section className="page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Community</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">People you could swap with</h2>
            </div>
            <Link to="/people" className="btn-secondary">See everyone →</Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((p) => <PersonCard key={p.id} person={p} loggedIn={!!user} />)}
          </div>
        </section>
      )}

      {/* FEATURES */}
      <section className="page">
        <p className="eyebrow text-center">Why SkillSwap</p>
        <h2 className="mt-2 text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Everything you need to learn from each other</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-2xl dark:bg-brand-500/20">{f.icon}</span>
              <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
              <p className="mt-1.5 text-slate-600 dark:text-slate-400">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="page max-w-3xl">
        <p className="eyebrow text-center">FAQ</p>
        <h2 className="mt-2 text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Good questions</h2>
        <div className="mt-8 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="card group p-5 open:shadow-lift">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {f.q}
                <span className="text-xl text-brand-600 transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-slate-600 dark:text-slate-400">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="page">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-10 text-center text-white sm:p-16">
            <div className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full bg-accent-500/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -right-10 h-64 w-64 rounded-full bg-brand-300/30 blur-3xl" />
            <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">Ready to trade a skill?</h2>
            <p className="relative mx-auto mt-3 max-w-md text-brand-100">Create your profile in a minute and see who you match with today.</p>
            <Link to="/register" className="btn-accent btn-lg relative mt-8">Create my profile</Link>
          </div>
        </section>
      )}
    </>
  )
}
