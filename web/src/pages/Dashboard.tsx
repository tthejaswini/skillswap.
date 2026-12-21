import { useEffect, useState, type ReactNode } from 'react'
import { ArrowRight, CalendarDays, Handshake, Heart, Hourglass, MessageCircle, Pencil, Plus, Search, Video, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { useSummary } from '../auth/SummaryContext'
import { Avatar } from '../components/Avatar'
import { SkillChip } from '../components/SkillChip'
import { Skeleton } from '../components/Skeleton'
import { formatWhen } from '../components/SessionCard'
import type { Candidate, MatchSummary, SessionItem } from '../lib/types'

function Tile({ to, Icon, label, value, hint }: { to: string; Icon: LucideIcon; label: string; value: ReactNode; hint?: string }) {
  return (
    <Link to={to} className="card card-hover p-5">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200"><Icon className="h-5 w-5" aria-hidden="true" /></span>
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

  const todo = [
    !user.bio.trim() && 'Write a short bio',
    user.teach.length === 0 && 'Add a skill you can teach',
    user.learn.length === 0 && 'Add a skill you want to learn',
  ].filter(Boolean) as string[]
  const next = (sessions ?? []).filter((s) => s.status === 'accepted' && new Date(s.startsAt).getTime() > Date.now() - 3600_000).sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt))[0]
  const upcoming = (sessions ?? []).filter((s) => s.status === 'accepted' || (s.status === 'proposed' && s.proposedByMe)).length
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="page">
      <header className="animate-fade-up relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-6 text-white shadow-lg sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-accent-500/30 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-5">
          <Avatar name={user.name} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-widest text-white/70">Dashboard</p>
            <h1 className="font-display text-2xl font-extrabold sm:text-3xl">{greet}, {user.name.split(' ')[0]}</h1>
            <p className="mt-1 text-white/80">{matches && matches.length ? 'Here’s what’s happening with your swaps.' : 'Start swiping to find your first swap partner.'}</p>
          </div>
          <Link to="/discover" className="btn-accent"><Heart className="h-4 w-4" /> Find people to swap with</Link>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile to="/matches" Icon={Handshake} label="Matches" value={matches ? matches.length : <Skeleton className="h-8 w-10" />} />
        <Tile to="/matches" Icon={MessageCircle} label="Unread messages" value={unreadMessages} hint={unreadMessages ? 'Reply now' : undefined} />
        <Tile to="/sessions" Icon={Hourglass} label="Waiting for your reply" value={pendingSessions} hint={pendingSessions ? 'Respond' : undefined} />
        <Tile to="/sessions" Icon={CalendarDays} label="Upcoming sessions" value={sessions ? upcoming : <Skeleton className="h-8 w-10" />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {next ? (
            <section className="card relative overflow-hidden p-6">
              <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-brand-500 to-accent-500" />
              <p className="eyebrow">Next session</p>
              <h2 className="mt-2 text-xl font-bold">{next.teacher.id === user.id ? `You teach ${next.skill.name} to ${next.learner.name}` : `${next.teacher.name} teaches you ${next.skill.name}`}</h2>
              <p className="mt-1 text-slate-600 dark:text-slate-400">{formatWhen(next.startsAt)} · {next.durationMin} min</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {next.meetingUrl && <a href={next.meetingUrl} target="_blank" rel="noopener noreferrer" className="btn-accent"><Video className="h-4 w-4" /> Join video call</a>}
                <Link to={`/chat/${next.matchId}`} className="btn-secondary">Open chat</Link>
              </div>
            </section>
          ) : sessions && (
            <section className="card flex items-center gap-4 p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200"><CalendarDays className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold">No session planned yet</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">Open a chat with a match and propose a time to meet.</p>
              </div>
              <Link to="/matches" className="btn-secondary">Your matches</Link>
            </section>
          )}

          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Suggested for you</h2>
              <Link to="/discover" className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">Start swiping <ArrowRight className="inline h-4 w-4" /></Link>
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
          {todo.length > 0 ? (
            <section className="card border-brand-200 p-6 dark:border-brand-500/40">
              <h2 className="text-lg font-bold">Finish your profile</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">A complete profile gets better matches.</p>
              <ul className="mt-4 space-y-2 text-sm">
                {todo.map((t) => (
                  <li key={t}><Link to="/profile" className="flex items-center gap-2 font-medium text-brand-600 hover:underline dark:text-brand-400"><Plus className="h-4 w-4" aria-hidden="true" />{t}</Link></li>
                ))}
              </ul>
            </section>
          ) : (
            <section className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Your skills</h2>
                <Link to="/profile" className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">Edit</Link>
              </div>
              <p className="eyebrow mt-4">You teach</p>
              <div className="mt-2 flex flex-wrap gap-1.5">{user.teach.map((k) => <SkillChip key={k.id} skill={k} />)}</div>
              <p className="eyebrow mt-4">You want to learn</p>
              <div className="mt-2 flex flex-wrap gap-1.5">{user.learn.map((k) => <SkillChip key={k.id} skill={k} />)}</div>
            </section>
          )}

          <section className="card p-6">
            <h2 className="text-lg font-bold">Quick actions</h2>
            <div className="mt-4 grid gap-2">
              <Link to="/discover" className="btn-primary"><Heart className="h-4 w-4" /> Swipe on people</Link>
              <Link to="/people" className="btn-secondary"><Search className="h-4 w-4" /> Explore everyone</Link>
              <Link to="/profile" className="btn-secondary"><Pencil className="h-4 w-4" /> Edit my skills</Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
