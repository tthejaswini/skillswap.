import { useEffect, useState, type ReactNode } from 'react'
import { CalendarDays, Handshake, Heart, Hourglass, MessageCircle, Pencil, Plus, Video, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { useSummary } from '../auth/SummaryContext'
import { Avatar } from '../components/Avatar'
import { SkillChip } from '../components/SkillChip'
import { Skeleton } from '../components/Skeleton'
import { formatWhen } from '../components/SessionCard'
import type { Candidate, MatchSummary, SessionItem } from '../lib/types'

const TONES = {
  violet: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
  sky: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
  amber: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
} as const

function Tile({ to, Icon, label, value, hint, tone }: { to: string; Icon: LucideIcon; label: string; value: ReactNode; hint?: string; tone: keyof typeof TONES }) {
  return (
    <Link to={to} className="card card-hover flex items-center gap-3 px-4 py-[1.2vh]">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TONES[tone]}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
      <div className="min-w-0">
        <div className="font-display text-2xl font-extrabold leading-none">{value}</div>
        <p className="mt-1 truncate text-[13px] font-medium text-slate-600 dark:text-slate-400">{label}{hint && <span className="ml-1.5 font-bold text-accent-600">· {hint}</span>}</p>
      </div>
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
    api.discover().then((r) => setPicks(r.candidates.slice(0, 5))).catch(() => setPicks([]))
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
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-[1.6vh] px-4 py-[2vh] sm:px-6">
      <header className="animate-fade-up relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-5 py-[1.8vh] text-white shadow-md">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-xl font-extrabold sm:text-2xl">{greet}, {user.name.split(' ')[0]}</h1>
            <p className="truncate text-sm text-white/85">{matches && matches.length ? 'Here’s what’s happening with your swaps.' : 'Start swiping to find your first swap partner.'}</p>
          </div>
          <Link to="/discover" className="btn bg-white text-violet-700 shadow-sm hover:bg-violet-50"><Heart className="h-4 w-4" /> <span className="hidden sm:inline">Find people to swap with</span><span className="sm:hidden">Swipe</span></Link>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile tone="violet" to="/matches" Icon={Handshake} label="Matches" value={matches ? matches.length : <Skeleton className="h-6 w-8" />} />
        <Tile tone="sky" to="/matches" Icon={MessageCircle} label="Unread messages" value={unreadMessages} hint={unreadMessages ? 'Reply' : undefined} />
        <Tile tone="amber" to="/sessions" Icon={Hourglass} label="Need your reply" value={pendingSessions} hint={pendingSessions ? 'Respond' : undefined} />
        <Tile tone="emerald" to="/sessions" Icon={CalendarDays} label="Upcoming sessions" value={sessions ? upcoming : <Skeleton className="h-6 w-8" />} />
      </div>

      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-3">
        <div className="flex min-h-0 flex-col gap-3 lg:col-span-2">
          {next ? (
            <section className="card relative overflow-hidden border-violet-200 bg-gradient-to-br from-violet-50 to-white p-4 dark:border-violet-500/30 dark:from-violet-500/10 dark:to-slate-900">
              <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-indigo-500 to-fuchsia-500" />
              <div className="flex flex-wrap items-center justify-between gap-3 pl-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">Next session</p>
                  <h2 className="mt-0.5 truncate text-lg font-bold">{next.teacher.id === user.id ? `You teach ${next.skill.name} to ${next.learner.name}` : `${next.teacher.name} teaches you ${next.skill.name}`}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{formatWhen(next.startsAt)} · {next.durationMin} min</p>
                </div>
                <div className="flex gap-2">
                  {next.meetingUrl && <a href={next.meetingUrl} target="_blank" rel="noopener noreferrer" className="btn-accent !py-2"><Video className="h-4 w-4" /> Join call</a>}
                  <Link to={`/chat/${next.matchId}`} className="btn-secondary !py-2">Open chat</Link>
                </div>
              </div>
            </section>
          ) : sessions && (
            <section className="card flex items-center gap-3 border-dashed p-4">
              <CalendarDays className="h-5 w-5 shrink-0 text-violet-600" />
              <p className="flex-1 text-sm text-slate-600 dark:text-slate-400"><b className="text-slate-900 dark:text-slate-100">No session planned yet.</b> Open a chat with a match and propose a time.</p>
            </section>
          )}

          <section className="card flex min-h-0 flex-1 flex-col p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Suggested for you</h2>
            </div>
            <div className="mt-2 min-h-0 flex-1 space-y-1 overflow-hidden">
              {picks === null && [0, 1, 2].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
              {picks?.length === 0 && <p className="text-slate-500">No suggestions yet. Add skills to your profile and we’ll find people for you.</p>}
              {picks?.map((c, i) => (
                <Link key={c.id} to={`/u/${c.username}`} className={`flex items-center gap-3 rounded-xl p-2 transition hover:bg-violet-50 dark:hover:bg-slate-800/60 ${i === 2 ? '[@media(max-height:780px)]:hidden' : i === 3 ? '[@media(max-height:880px)]:hidden' : i === 4 ? '[@media(max-height:980px)]:hidden' : ''}`}>
                  <Avatar name={c.name} size="sm" />
                  <p className="w-32 shrink-0 truncate font-semibold">{c.name}</p>
                  <div className="flex min-w-0 flex-1 flex-wrap gap-1.5 overflow-hidden">
                    {(c.fit.theyTeachMe.length ? c.fit.theyTeachMe : c.teach).slice(0, 3).map((k) => <SkillChip key={k.id} skill={k} />)}
                  </div>
                  {c.fit.mutual && <span className="hidden rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700 sm:inline dark:bg-emerald-500/20 dark:text-emerald-300">Two-way swap</span>}
                </Link>
              ))}
            </div>
          </section>
        </div>

        <aside className="flex min-h-0 flex-col gap-3">
          {todo.length > 0 ? (
            <section className="card border-amber-200 bg-amber-50/60 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
              <h2 className="text-lg font-bold">Finish your profile</h2>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">A complete profile gets better matches.</p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {todo.map((t) => (
                  <li key={t}><Link to="/profile" className="flex items-center gap-2 font-semibold text-amber-800 hover:underline dark:text-amber-300"><Plus className="h-4 w-4" aria-hidden="true" />{t}</Link></li>
                ))}
              </ul>
            </section>
          ) : (
            <section className="card min-h-0 flex-1 overflow-hidden p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Your skills</h2>
                <Link to="/profile" className="inline-flex items-center gap-1 text-sm font-semibold text-violet-600 hover:underline dark:text-violet-300"><Pencil className="h-3.5 w-3.5" /> Edit</Link>
              </div>
              <p className="mt-2 text-xs font-bold uppercase tracking-widest text-slate-500">You teach</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">{user.teach.map((k) => <SkillChip key={k.id} skill={k} />)}</div>
              <p className="mt-3 text-xs font-bold uppercase tracking-widest text-slate-500">You want to learn</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">{user.learn.map((k) => <SkillChip key={k.id} skill={k} />)}</div>
            </section>
          )}

        </aside>
      </div>
    </div>
  )
}
