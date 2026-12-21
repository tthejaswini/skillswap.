import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeftRight, Heart, PartyPopper, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { useToast } from '../components/Toast'
import { Avatar } from '../components/Avatar'
import { SkillList } from '../components/SkillChip'
import { EmptyState, ErrorNote, Spinner } from '../components/ui'
import type { Candidate } from '../lib/types'

type Dir = 'like' | 'pass'

function CandidateCard({ c, leaving, onDecide, interactive }: { c: Candidate; leaving: Dir | null; onDecide: (d: Dir) => void; interactive: boolean }) {
  const [dx, setDx] = useState(0)
  const start = useRef<number | null>(null)

  const down = (e: React.PointerEvent) => {
    if (!interactive) return
    start.current = e.clientX
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: React.PointerEvent) => {
    if (start.current !== null) setDx(e.clientX - start.current)
  }
  const up = () => {
    if (start.current === null) return
    start.current = null
    if (Math.abs(dx) > 110) onDecide(dx > 0 ? 'like' : 'pass')
    setDx(0)
  }

  const x = leaving ? (leaving === 'like' ? 700 : -700) : dx
  const dragging = start.current !== null
  const likeOpacity = Math.min(Math.max(x / 110, 0), 1)
  const passOpacity = Math.min(Math.max(-x / 110, 0), 1)

  return (
    <div
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      style={{ transform: `translateX(${x}px) rotate(${x / 25}deg)`, transition: dragging ? 'none' : 'transform 0.25s ease, opacity 0.25s', opacity: leaving ? 0 : 1, touchAction: 'pan-y' }}
      className={`card absolute inset-0 flex select-none flex-col overflow-hidden shadow-lift ${interactive ? 'cursor-grab active:cursor-grabbing' : ''}`}
    >
      <div className="relative h-28 shrink-0 bg-gradient-to-br from-brand-500 via-brand-600 to-accent-500">
        <div className="dot-grid absolute inset-0 opacity-30" />
        <span style={{ opacity: likeOpacity }} className="absolute left-5 top-5 -rotate-12 rounded-lg border-4 border-emerald-300 px-3 py-1 text-lg font-extrabold tracking-wider text-emerald-200">CONNECT</span>
        <span style={{ opacity: passOpacity }} className="absolute right-5 top-5 rotate-12 rounded-lg border-4 border-rose-300 px-3 py-1 text-lg font-extrabold tracking-wider text-rose-200">PASS</span>
        {c.fit.mutual && <span className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-emerald-700 shadow"><ArrowLeftRight className="mr-1 inline h-3.5 w-3.5" />Two-way swap</span>}
        <div className="absolute -bottom-10 left-6 z-10 rounded-full ring-4 ring-white dark:ring-slate-900"><Avatar name={c.name} size="xl" /></div>
      </div>

      <div className="flex flex-1 flex-col overflow-y-auto px-6 pb-6 pt-12">
        <h2 className="mt-1 truncate text-2xl font-extrabold tracking-tight">{c.name}</h2>
        <Link to={`/u/${c.username}`} className="w-fit text-sm text-brand-600 hover:underline dark:text-brand-400" onPointerDown={(e) => e.stopPropagation()}>@{c.username}</Link>
        {c.bio && <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{c.bio}</p>}

        <div className="mt-5 space-y-4">
          <div className="rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-700 dark:text-brand-200">{c.fit.theyTeachMe.length ? `${c.name.split(' ')[0]} can teach you` : 'They teach'}</p>
            <SkillList skills={c.fit.theyTeachMe.length ? c.fit.theyTeachMe : c.teach} />
          </div>
          <div className="rounded-xl bg-accent-400/10 p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-accent-600">{c.fit.iTeachThem.length ? 'You can teach them' : 'They want to learn'}</p>
            <SkillList skills={c.fit.iTeachThem.length ? c.fit.iTeachThem : c.learn} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Discover() {
  const { user } = useAuth()
  const toast = useToast()
  const [deck, setDeck] = useState<Candidate[] | null>(null)
  const [error, setError] = useState('')
  const [leaving, setLeaving] = useState<Dir | null>(null)
  const [matched, setMatched] = useState<Candidate | null>(null)

  useEffect(() => {
    api.discover().then((r) => setDeck(r.candidates)).catch((e) => setError(e.message))
  }, [])

  const decide = useCallback(
    (direction: Dir) => {
      if (!deck?.length || leaving || matched) return
      const target = deck[0]
      setLeaving(direction)
      setTimeout(async () => {
        setDeck((d) => d?.slice(1) ?? [])
        setLeaving(null)
        try {
          const r = await api.swipe(target.id, direction)
          if (r.matched) setMatched(target)
        } catch (e) {
          toast((e as Error).message, 'error')
        }
      }, 250)
    },
    [deck, leaving, matched, toast],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') decide('like')
      if (e.key === 'ArrowLeft') decide('pass')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [decide])

  if (error) return <div className="page"><ErrorNote>{error}</ErrorNote></div>
  if (!deck) return <Spinner label="Finding your people" />

  const bringBack = async () => {
    await api.resetPasses()
    setDeck(null)
    api.discover().then((r) => setDeck(r.candidates)).catch((e) => setError((e as Error).message))
  }

  const noSkills = !user || (user.teach.length === 0 && user.learn.length === 0)

  return (
    <div className="page max-w-xl !py-4">
      <div className="[@media(max-height:700px)]:hidden">
      <p className="eyebrow text-center">Discover</p>
      <h1 className="page-title mt-1 text-center !text-2xl sm:!text-4xl">Your best fits, ranked</h1>
      <p className="mt-2 hidden text-center text-slate-600 dark:text-slate-400 sm:block [@media(max-height:760px)]:!hidden">Swipe right to connect, left to pass. Arrow keys work too.</p>
      </div>

      {deck.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title={noSkills ? 'Add your skills first' : 'You’ve seen everyone for now'}
            text={noSkills
              ? 'Discover shows people whose skills fit yours. Tell us what you can teach and want to learn, and we’ll line them up.'
              : 'Discover shows people one by one so you can connect or pass. You’ve been through the whole list. Bring back the people you passed, browse everyone, or add more skills to widen your fit.'}
            action={
              <div className="flex flex-wrap justify-center gap-3">
                {noSkills ? <Link to="/profile" className="btn-primary">Set up my profile</Link> : (
                  <>
                    <button className="btn-primary" onClick={bringBack}>Bring back people I passed</button>
                    <Link to="/people" className="btn-secondary">Explore everyone</Link>
                    <Link to="/profile" className="btn-secondary">Edit my skills</Link>
                  </>
                )}
              </div>
            }
          />
        </div>
      ) : (
        <>
          <div className="relative mx-auto mt-6 h-[min(32rem,calc(100dvh-19rem))] sm:h-[min(32rem,calc(100dvh-29rem))] min-h-[15rem] w-full">
            {deck[1] && <div className="card absolute inset-0 scale-95 opacity-60" aria-hidden="true" />}
            <CandidateCard key={deck[0].id} c={deck[0]} leaving={leaving} onDecide={decide} interactive={!leaving} />
          </div>
          <div className="mt-6 flex items-center justify-center gap-6">
            <button onClick={() => decide('pass')} className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-rose-400 bg-white text-2xl text-rose-500 shadow transition hover:bg-rose-50 active:scale-95 dark:bg-slate-900 dark:hover:bg-rose-500/10" aria-label="Pass"><X className="h-7 w-7" /></button>
            <button onClick={() => decide('like')} className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-2xl text-white shadow-lg transition hover:bg-emerald-600 active:scale-95" aria-label="Connect"><Heart className="h-7 w-7 fill-current" /></button>
          </div>
          <p className="mt-4 text-center text-sm text-slate-500">{deck.length} {deck.length === 1 ? 'person' : 'people'} left</p>
        </>
      )}

      {matched && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4" role="dialog" aria-modal="true" aria-label="New match">
          <div className="card animate-pop w-full max-w-sm p-8 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 text-white"><PartyPopper className="h-8 w-8" /></span>
            <h2 className="mt-3 text-2xl font-extrabold">It’s a match!</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">You and <strong>{matched.name}</strong> both want to swap skills.</p>
            <div className="mt-6 flex flex-col gap-3">
              <Link to="/matches" className="btn-primary">See my matches</Link>
              <button className="btn-secondary" onClick={() => setMatched(null)}>Keep swiping</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
