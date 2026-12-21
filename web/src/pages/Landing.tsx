import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Avatar } from '../components/Avatar'
import { SkillChip } from '../components/SkillChip'

const steps = [
  { n: '1', title: 'Tell us your skills', text: 'List what you can teach and what you want to learn. Be as casual or as specific as you like.' },
  { n: '2', title: 'Swipe on real fits', text: 'We rank people by how well your skills line up, and show you exactly why.' },
  { n: '3', title: 'Match and swap', text: 'When you both say yes, you get each other’s contact and can set up your first session.' },
]

const sample = {
  teach: { id: 'a', name: 'Guitar', category: 'Music' },
  learn: { id: 'b', name: 'Python', category: 'Programming' },
}

export default function Landing() {
  const { user } = useAuth()
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[28rem] w-[60rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-400/30 via-brand-300/20 to-accent-400/30 blur-3xl" />
        <div className="page relative grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="mb-4 inline-block rounded-full bg-brand-100 px-4 py-1.5 text-sm font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
              Free skill exchange, powered by people
            </p>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Teach what you know.<br />
              <span className="bg-gradient-to-r from-brand-600 to-accent-500 bg-clip-text text-transparent">Learn what you love.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-slate-600 dark:text-slate-400">
              SkillSwap pairs you with people who can teach what you want to learn, and want to learn what you can teach. No fees, just a fair swap.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {user ? (
                <Link to="/discover" className="btn-primary btn-lg">Go to Discover</Link>
              ) : (
                <>
                  <Link to="/register" className="btn-primary btn-lg">Get started, it’s free</Link>
                  <Link to="/about" className="btn-secondary btn-lg">How it works</Link>
                </>
              )}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-sm" aria-hidden="true">
            <div className="card absolute inset-0 rotate-3 opacity-60" />
            <div className="card relative -rotate-2 p-6 shadow-xl">
              <div className="flex items-center gap-4">
                <Avatar name="Diya S" size="lg" />
                <div>
                  <p className="text-lg font-bold">Diya S.</p>
                  <p className="text-sm text-slate-500">@diya_s</p>
                </div>
                <span className="ml-auto rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">Two-way swap</span>
              </div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">She can teach you</p>
              <div className="mt-2"><SkillChip skill={sample.teach} /></div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">You can teach her</p>
              <div className="mt-2"><SkillChip skill={sample.learn} /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="page">
        <h2 className="text-center text-3xl font-extrabold tracking-tight">How it works</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="card p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-lg font-extrabold text-white">{s.n}</span>
              <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-slate-600 dark:text-slate-400">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {!user && (
        <section className="page">
          <div className="rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 p-10 text-center text-white sm:p-14">
            <h2 className="text-3xl font-extrabold tracking-tight">Ready to trade a skill?</h2>
            <p className="mx-auto mt-3 max-w-md text-brand-100">Create your profile in a minute and see who you match with today.</p>
            <Link to="/register" className="btn-accent btn-lg mt-8">Create my profile</Link>
          </div>
        </section>
      )}
    </>
  )
}
