import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { Avatar } from '../components/Avatar'
import { SkillList } from '../components/SkillChip'
import { Spinner } from '../components/ui'
import { Stars } from '../components/Stars'
import NotFound from './NotFound'

export default function PublicProfile() {
  const { username = '' } = useParams()
  const [user, setUser] = useState<Awaited<ReturnType<typeof api.profile>>['user'] | null>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    setUser(null)
    setMissing(false)
    api.profile(username).then((r) => setUser(r.user)).catch(() => setMissing(true))
  }, [username])

  if (missing) return <NotFound />
  if (!user) return <Spinner />

  return (
    <div className="page max-w-2xl">
      <div className="card p-8">
        <div className="flex items-center gap-5">
          <Avatar name={user.name} size="xl" />
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">{user.name}</h1>
            <p className="text-slate-500">@{user.username}</p>
            <p className="mt-1 text-sm">
              {user.rating.count > 0 && user.rating.average !== null ? (
                <><Stars value={user.rating.average} /> <span className="font-semibold">{user.rating.average}</span> <span className="text-slate-500">({user.rating.count} review{user.rating.count > 1 ? 's' : ''})</span></>
              ) : (
                <span className="text-slate-500">No reviews yet</span>
              )}
            </p>
          </div>
        </div>
        {user.bio && <p className="mt-6 text-slate-700 dark:text-slate-300">{user.bio}</p>}
        <div className="mt-8 space-y-6">
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Can teach</h2>
            <SkillList skills={user.teach} />
          </div>
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Wants to learn</h2>
            <SkillList skills={user.learn} />
          </div>
          {user.reviews.length > 0 && (
            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Reviews</h2>
              <ul className="space-y-3">
                {user.reviews.map((r) => (
                  <li key={r.id} className="rounded-xl bg-slate-100 p-4 dark:bg-slate-800/60">
                    <div className="flex items-center justify-between gap-2">
                      <Stars value={r.rating} />
                      <span className="text-xs text-slate-500">{r.skill ? `${r.skill} · ` : ''}{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                    {r.comment && <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{r.comment}</p>}
                    <p className="mt-1 text-xs text-slate-500">— {r.reviewer.name}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {user.email && (
            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Contact (you matched!)</h2>
              <a href={`mailto:${user.email}`} className="font-medium text-brand-600 hover:underline dark:text-brand-400">{user.email}</a>
            </div>
          )}
        </div>
      </div>
      <p className="mt-6 text-center"><Link to="/discover" className="text-sm text-slate-500 hover:underline"><ArrowLeft className="mr-1 inline h-3.5 w-3.5" />Back to Discover</Link></p>
    </div>
  )
}
