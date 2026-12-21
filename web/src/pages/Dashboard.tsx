import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { useSummary } from '../auth/SummaryContext'
import { Avatar } from '../components/Avatar'
import { SkillChip } from '../components/SkillChip'
import { Skeleton } from '../components/Skeleton'
import { formatWhen } from '../components/SessionCard'
import type { Candidate, MatchSummary, SessionItem } from '../lib/types'

function Tile({ to, icon, label, value, hint }: { to: string; icon: string; label: string; value: ReactNode; hint?: string }) {
  return (
    <Link to={to} className="card card-hover p-5">
      <span className="text-2xl" aria-hidden="true">{icon}</span>
      <div className="mt-3 font-display text-3xl font-extrabold">{value}</div>
      <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{label}</p>
      {hint && <p className="mt-1 text-xs font-semibold text-accent-600">{hint}</p>}
    </Link>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { unreadMessages, pendingSessions } = useSummary()
  const [matches, setMatches] = useState<MatchSummary[] | null>(null)
  const [sessions, setSessions] = useState<SessionItem[] | null>(null)
  const [picks, setPicks] = useState<Candidate[] | null>(null)

  useEffect(() => {
    api.matches().then((r) => setMatches(r.matches)).catch(() => setMatches([]))
    api.sessions().then((r) => setSessions(r.sessions)).catch(() => setSessions([]))
    api.discover().then((r) => setPicks(r.candidates.slice(0, 3))).catch(() => setPicks([]))
  }, [])

  if (!user) return null

  const steps = [
    { done: true, label: 'Create your account' },
    { done: user.bio.trim().length > 0, label: 'Write a short bio', to: '/profile' },
    { done: user.teach.length > 0, label: 'Add a skill you can teach', to: '/profile' },
    { done: user.learn.length > 0, label: 'Add a skill you want to learn', to: '/profile' },
  ]
  const pct = Math.round((steps.filter((s) => s.done).length / steps.length) * 100)
  const next = (sessions ?? []).filter((s) => s.status === 'accepted' && new Date(s.startsAt).getTime() > Date.now() - 3600_000).sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt))[0]
  const upcoming = (sessions ?? []).filter((s) => s.status === 'accepted' || (s.status === 'proposed' && s.proposedByMe)).length
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="page">
      <div className="animate-fade-up flex flex-wrap items-center gap-5">
        <Avatar name={user.name} size="xl" />
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="page-title mt-1">{greet}, {user.name.split(' ')[0]} 👋</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">Here’s what’s happening with your swaps.</p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile to="/matches" icon="🤝" label="Matches" value={matches ? matches.length : <Skeleton className="h-8 w-10" />} />
        <Tile to="/matches" icon="💬" label="Unread messages" value={unreadMessages} hint={unreadMessages ? 'Reply now →' : undefined} />
        <Tile to="/sessions" icon="⏳" label="Waiting for your reply" value={pendingSessions} hint={pendingSessions ? 'Respond →' : undefined} />
        <Tile to="/sessions" icon="📅" label="Upcoming sessions" value={sessions ? upcoming : <Skeleton className="h-8 w-10" />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {next && (
            <section className="card relative overflow-hidden p-6">
              <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-brand-500 to-accent-500" />
              <p className="eyebrow">Next session</p>
              <h2 className="mt-2 text-xl font-bold">{next.teacher.id === user.id ? `You teach ${next.skill.name} to ${next.learner.name}` : `${next.teacher.name} teaches you ${next.skill.name}`}</h2>
              <p className="mt-1 text-slate-600 dark:text-slate-400">{formatWhen(next.startsAt)} · {next.durationMin} min</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {next.meetingUrl && <a href={next.meetingUrl} target="_blank" rel="noopener noreferrer" className="btn-accent">📹 Join video call</a>}
                <Link to={`/chat/${next.matchId}`} className="btn-secondary">Open chat</Link>
              </div>
            </section>
          )}

          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Suggested for you</h2>
              <Link to="/discover" className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">Start swiping →</Link>
            </div>
            <div className="mt-4 space-y-3">
              {picks === null && [0, 1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
              {picks?.length === 0 && <p className="text-slate-500">No suggestions yet. Add skills to your profile and we’ll find people for you.</p>}
              {picks?.map((c) => (
                <Link key={c.id} to={`/u/${c.username}`} className="flex items-center gap-4 rounded-xl p-3 transition hover:bg-slate-100 dark:hover:bg-slate-800/60">
                  <Avatar name={c.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{c.name}</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {(c.fit.theyTeachMe.length ? c.fit.theyTeachMe : c.teach).slice(0, 3).map((s) => <SkillChip key={s.id} skill={s} />)}
                    </div>
                  </div>
                  {c.fit.mutual && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">Two-way swap</span>}
                </Link>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Your profile</h2>
              <span className="font-display text-lg font-extrabold text-brand-600 dark:text-brand-400">{pct}%</span>
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all duration-700" style={{ width: `${pct}%` }} />
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {steps.map((s) => (
                <li key={s.label} className="flex items-center gap-2">
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${s.done ? 'bg-emerald-500 text-white' : 'border border-slate-300 text-transparent dark:border-slate-600'}`}>✓</span>
                  {s.done || !s.to ? <span className={s.done ? 'text-slate-500 line-through' : ''}>{s.label}</span> : <Link to={s.to} className="font-medium text-brand-600 hover:underline dark:text-brand-400">{s.label}</Link>}
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-6">
            <h2 className="text-lg font-bold">Quick actions</h2>
            <div className="mt-4 grid gap-2">
              <Link to="/discover" className="btn-primary">♥ Swipe on people</Link>
              <Link to="/people" className="btn-secondary">🔍 Explore everyone</Link>
              <Link to="/profile" className="btn-secondary">✏️ Edit my skills</Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
