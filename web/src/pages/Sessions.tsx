import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { useSummary } from '../auth/SummaryContext'
import { SessionCard } from '../components/SessionCard'
import { EmptyState, ErrorNote, Spinner } from '../components/ui'
import type { SessionItem } from '../lib/types'

export default function Sessions() {
  const { user } = useAuth()
  const { refresh } = useSummary()
  const [sessions, setSessions] = useState<SessionItem[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.sessions().then((r) => setSessions(r.sessions)).catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="page"><ErrorNote>{error}</ErrorNote></div>
  if (!sessions || !user) return <Spinner />

  const update = (s: SessionItem) => {
    setSessions((l) => (l ?? []).map((x) => (x.id === s.id ? s : x)))
    refresh()
  }

  const byTime = (a: SessionItem, b: SessionItem) => +new Date(a.startsAt) - +new Date(b.startsAt)
  const needsReply = sessions.filter((s) => s.status === 'proposed' && !s.proposedByMe).sort(byTime)
  const upcoming = sessions.filter((s) => s.status === 'accepted' || (s.status === 'proposed' && s.proposedByMe)).sort(byTime)
  const past = sessions.filter((s) => ['completed', 'declined', 'cancelled'].includes(s.status)).sort((a, b) => byTime(b, a))

  const Group = ({ title, items }: { title: string; items: SessionItem[] }) =>
    items.length === 0 ? null : (
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold">{title}</h2>
        <div className="space-y-3">
          {items.map((s) => (
            <div key={s.id}>
              <SessionCard session={s} myId={user.id} onChange={update} />
              <Link to={`/chat/${s.matchId}`} className="mt-1 inline-block text-xs text-brand-600 hover:underline dark:text-brand-400">Open conversation →</Link>
            </div>
          ))}
        </div>
      </section>
    )

  return (
    <div className="page max-w-3xl">
      <h1 className="page-title">Sessions</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">Your skill swaps in one place.</p>

      {sessions.length === 0 ? (
        <div className="mt-10">
          <EmptyState title="No sessions yet" text="Open a conversation with one of your matches and plan your first swap." action={<Link to="/matches" className="btn-primary">Go to matches</Link>} />
        </div>
      ) : (
        <>
          <Group title="Needs your reply" items={needsReply} />
          <Group title="Upcoming" items={upcoming} />
          <Group title="Past" items={past} />
        </>
      )}
    </div>
  )
}
