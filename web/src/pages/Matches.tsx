import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { useToast } from '../components/Toast'
import { Avatar } from '../components/Avatar'
import { SkillList } from '../components/SkillChip'
import { EmptyState, ErrorNote, Spinner } from '../components/ui'
import type { MatchItem } from '../lib/types'

export default function Matches() {
  const { user } = useAuth()
  const toast = useToast()
  const [matches, setMatches] = useState<MatchItem[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.matches().then((r) => setMatches(r.matches)).catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="page"><ErrorNote>{error}</ErrorNote></div>
  if (!matches || !user) return <Spinner />

  const copy = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email)
      toast('Email copied')
    } catch {
      toast('Could not copy the email', 'error')
    }
  }

  const myLearn = new Set(user.learn.map((s) => s.id))
  const myTeach = new Set(user.teach.map((s) => s.id))

  return (
    <div className="page max-w-3xl">
      <h1 className="page-title">Your matches</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">Reach out and agree on a time for your first swap.</p>

      {matches.length === 0 ? (
        <div className="mt-10">
          <EmptyState title="No matches yet" text="When you and someone else both swipe right, they’ll show up here." action={<Link to="/discover" className="btn-primary">Start swiping</Link>} />
        </div>
      ) : (
        <ul className="mt-8 space-y-5">
          {matches.map((m) => {
            const u = m.user
            return (
              <li key={m.id} className="card p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-4">
                  <Avatar name={u.name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-lg font-bold">{u.name}</h2>
                    <Link to={`/u/${u.username}`} className="text-sm text-brand-600 hover:underline dark:text-brand-400">@{u.username}</Link>
                    <p className="text-xs text-slate-500">Matched {new Date(m.matchedAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <a href={`mailto:${u.email}`} className="btn-primary !py-2">Email</a>
                    <button onClick={() => copy(u.email)} className="btn-secondary !py-2">Copy</button>
                  </div>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">They can teach you</p>
                    <SkillList skills={u.teach.filter((s) => myLearn.has(s.id))} empty="Nothing in your list yet" />
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">You can teach them</p>
                    <SkillList skills={u.learn.filter((s) => myTeach.has(s.id))} empty="Nothing in their list yet" />
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
