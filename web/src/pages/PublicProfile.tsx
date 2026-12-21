import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { Avatar } from '../components/Avatar'
import { SkillList } from '../components/SkillChip'
import { Spinner } from '../components/ui'
import type { PublicUser } from '../lib/types'
import NotFound from './NotFound'

export default function PublicProfile() {
  const { username = '' } = useParams()
  const [user, setUser] = useState<(PublicUser & { email?: string }) | null>(null)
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
          {user.email && (
            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Contact (you matched!)</h2>
              <a href={`mailto:${user.email}`} className="font-medium text-brand-600 hover:underline dark:text-brand-400">{user.email}</a>
            </div>
          )}
        </div>
      </div>
      <p className="mt-6 text-center"><Link to="/discover" className="text-sm text-slate-500 hover:underline">← Back to Discover</Link></p>
    </div>
  )
}
