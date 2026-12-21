import { Link } from 'react-router-dom'
import { Check, Heart, MessageCircle } from 'lucide-react'
import type { DirectoryPerson } from '../lib/types'
import { Avatar } from './Avatar'
import { SkillChip } from './SkillChip'
import { Stars } from './Stars'

interface Props {
  person: DirectoryPerson
  loggedIn: boolean
  busy?: boolean
  onConnect?: (p: DirectoryPerson) => void
  style?: React.CSSProperties
}

export function PersonCard({ person: p, loggedIn, busy, onConnect, style }: Props) {
  const fitLabel = p.fit?.mutual ? 'Two-way swap' : p.fit?.theyTeachMe.length ? 'Teaches what you want' : p.fit?.iTeachThem.length ? 'Wants what you teach' : null

  return (
    <article className="card card-hover animate-fade-up flex flex-col p-5" style={style}>
      <div className="flex items-start gap-3">
        <Avatar name={p.name} size="md" />
        <div className="min-w-0 flex-1">
          <Link to={`/u/${p.username}`} className="block truncate font-bold hover:text-brand-600 dark:hover:text-brand-400">{p.name}</Link>
          <p className="text-sm text-slate-500">@{p.username}</p>
          <p className="mt-0.5 text-xs">
            {p.rating.count > 0 && p.rating.average !== null ? (
              <><Stars value={p.rating.average} size="h-3.5 w-3.5" /> <span className="font-semibold">{p.rating.average}</span> <span className="text-slate-500">({p.rating.count})</span></>
            ) : (
              <span className="text-slate-400">New member</span>
            )}
          </p>
        </div>
        {fitLabel && (
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${p.fit?.mutual ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200'}`}>
            {fitLabel}
          </span>
        )}
      </div>

      {p.bio && <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{p.bio}</p>}

      <div className="mt-4 space-y-3">
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Teaches</p>
          <div className="flex flex-wrap gap-1.5">{p.teach.slice(0, 4).map((s) => <SkillChip key={s.id} skill={s} />)}{p.teach.length === 0 && <span className="text-xs text-slate-400">Nothing yet</span>}</div>
        </div>
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Wants to learn</p>
          <div className="flex flex-wrap gap-1.5">{p.learn.slice(0, 3).map((s) => <SkillChip key={s.id} skill={s} />)}{p.learn.length === 0 && <span className="text-xs text-slate-400">Nothing yet</span>}</div>
        </div>
      </div>

      <div className="mt-auto flex gap-2 pt-5">
        {p.status === 'matched' && p.matchId ? (
          <Link to={`/chat/${p.matchId}`} className="btn-primary flex-1 !py-2"><MessageCircle className="h-4 w-4" /> Message</Link>
        ) : p.status === 'liked' ? (
          <span className="btn flex-1 cursor-default !py-2 bg-slate-100 text-slate-500 dark:bg-slate-800"><Check className="h-4 w-4" /> Request sent</span>
        ) : loggedIn ? (
          <button className="btn-primary flex-1 !py-2" disabled={busy} onClick={() => onConnect?.(p)}><Heart className="h-4 w-4" /> Connect</button>
        ) : (
          <Link to="/register" className="btn-primary flex-1 !py-2">Join to connect</Link>
        )}
        <Link to={`/u/${p.username}`} className="btn-secondary !py-2">Profile</Link>
      </div>
    </article>
  )
}
