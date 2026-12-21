import { useState } from 'react'
import { Check, Video } from 'lucide-react'
import { api } from '../lib/api'
import type { SessionItem } from '../lib/types'
import { useToast } from './Toast'
import { Stars, StarInput } from './Stars'
import { CreateMeetHint } from './MeetLink'

export const formatWhen = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

const STATUS: Record<string, { label: string; cls: string }> = {
  proposed: { label: 'Waiting for reply', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200' },
  accepted: { label: 'Confirmed', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200' },
  completed: { label: 'Completed', cls: 'bg-brand-100 text-brand-800 dark:bg-brand-500/20 dark:text-brand-200' },
  declined: { label: 'Declined', cls: 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400' },
  cancelled: { label: 'Cancelled', cls: 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400' },
}

interface Props {
  session: SessionItem
  myId: string
  onChange: (s: SessionItem) => void
}

export function SessionCard({ session: s, myId, onChange }: Props) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [editingLink, setEditingLink] = useState(false)
  const [link, setLink] = useState(s.meetingUrl)

  const iTeach = s.teacher.id === myId
  const other = iTeach ? s.learner : s.teacher
  const headline = iTeach ? `You teach ${s.skill.name} to ${other.name}` : `${other.name} teaches you ${s.skill.name}`
  const started = new Date(s.startsAt).getTime() <= Date.now()
  const st = STATUS[s.status]

  const act = async (action: 'accept' | 'decline' | 'cancel' | 'complete') => {
    setBusy(true)
    try {
      onChange((await api.actOnSession(s.id, action)).session)
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const saveLink = async () => {
    setBusy(true)
    try {
      onChange((await api.setMeetingUrl(s.id, link.trim())).session)
      setEditingLink(false)
      toast('Video call link saved')
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const upcoming = s.status === 'proposed' || s.status === 'accepted'

  const submitReview = async () => {
    if (!rating) return toast('Pick a star rating first', 'error')
    setBusy(true)
    try {
      await api.review(s.id, { rating, comment })
      toast('Thanks for your review!')
      setReviewing(false)
      onChange({ ...s, reviewedByMe: true })
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{headline}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">{formatWhen(s.startsAt)} · {s.durationMin} min</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${st.cls}`}>{st.label}</span>
      </div>
      {s.note && <p className="mt-2 text-sm italic text-slate-600 dark:text-slate-400">“{s.note}”</p>}

      {upcoming && s.meetingUrl && !editingLink && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <a href={s.meetingUrl} target="_blank" rel="noopener noreferrer" className="btn-accent !py-2"><Video className="h-4 w-4" /> Join video call</a>
          <button onClick={() => setEditingLink(true)} className="text-xs text-slate-500 hover:underline">Change link</button>
        </div>
      )}
      {upcoming && !s.meetingUrl && !editingLink && (
        <button onClick={() => setEditingLink(true)} className="mt-3 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">+ Add a video call link</button>
      )}
      {editingLink && (
        <div className="mt-3">
          <div className="flex gap-2">
            <input className="input" type="url" placeholder="https://meet.google.com/…" maxLength={300} value={link} onChange={(e) => setLink(e.target.value)} aria-label="Video call link" />
            <button disabled={busy} onClick={saveLink} className="btn-primary !py-2">Save</button>
            <button onClick={() => { setEditingLink(false); setLink(s.meetingUrl) }} className="btn-ghost !py-2">Cancel</button>
          </div>
          <CreateMeetHint />
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {s.status === 'proposed' && !s.proposedByMe && (
          <>
            <button disabled={busy} onClick={() => act('accept')} className="btn-primary !py-2">Accept</button>
            <button disabled={busy} onClick={() => act('decline')} className="btn-secondary !py-2">Decline</button>
          </>
        )}
        {s.status === 'proposed' && s.proposedByMe && (
          <button disabled={busy} onClick={() => act('cancel')} className="btn-secondary !py-2">Withdraw</button>
        )}
        {s.status === 'accepted' && (
          <>
            {started && <button disabled={busy} onClick={() => act('complete')} className="btn-primary !py-2">Mark as done</button>}
            <button disabled={busy} onClick={() => act('cancel')} className="btn-secondary !py-2">Cancel</button>
          </>
        )}
        {s.status === 'completed' && !s.reviewedByMe && !reviewing && (
          <button onClick={() => setReviewing(true)} className="btn-accent !py-2">Leave a review</button>
        )}
        {s.status === 'completed' && s.reviewedByMe && <span className="text-sm text-slate-500"><Check className="mr-1 inline h-4 w-4" />You reviewed this session</span>}
      </div>

      {reviewing && (
        <div className="mt-4 space-y-3 rounded-xl bg-slate-100 p-4 dark:bg-slate-800/60">
          <p className="text-sm font-semibold">How was {iTeach ? 'learning with' : 'being taught by'} {other.name}?</p>
          <StarInput value={rating} onChange={setRating} />
          <textarea className="input min-h-20" placeholder="Optional: what went well?" maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} />
          <div className="flex gap-2">
            <button disabled={busy} onClick={submitReview} className="btn-primary !py-2">Submit review</button>
            <button onClick={() => setReviewing(false)} className="btn-ghost !py-2">Cancel</button>
          </div>
          {rating > 0 && <Stars value={rating} />}
        </div>
      )}
    </div>
  )
}
