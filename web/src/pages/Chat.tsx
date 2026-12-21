import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { useSummary } from '../auth/SummaryContext'
import { useToast } from '../components/Toast'
import { Avatar } from '../components/Avatar'
import { SessionCard } from '../components/SessionCard'
import { Spinner } from '../components/ui'
import { CreateMeetHint } from '../components/MeetLink'
import type { ChatMessage, MatchSummary, SessionItem } from '../lib/types'
import NotFound from './NotFound'

const toLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
const tomorrowEvening = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(18, 0, 0, 0)
  return toLocalInput(d)
}

function ProposeForm({ match, myId, mySkills, onCreated, onClose }: {
  match: MatchSummary
  myId: string
  mySkills: MatchSummary['user']['teach']
  onCreated: (s: SessionItem) => void
  onClose: () => void
}) {
  const toast = useToast()
  const other = match.user
  const options = [
    { id: myId, label: 'I teach', skills: mySkills },
    { id: other.id, label: `${other.name.split(' ')[0]} teaches`, skills: other.teach },
  ].filter((o) => o.skills.length > 0)

  const [teacherId, setTeacherId] = useState(options[0]?.id ?? '')
  const skills = options.find((o) => o.id === teacherId)?.skills ?? []
  const [skillId, setSkillId] = useState(skills[0]?.id ?? '')
  const [startsAt, setStartsAt] = useState(tomorrowEvening())
  const [durationMin, setDuration] = useState(60)
  const [note, setNote] = useState('')
  const [meetingUrl, setMeetingUrl] = useState('')
  const [busy, setBusy] = useState(false)

  if (options.length === 0) {
    return <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">Neither of you has a skill listed to teach yet.</p>
  }

  const changeTeacher = (id: string) => {
    setTeacherId(id)
    setSkillId(options.find((o) => o.id === id)?.skills[0]?.id ?? '')
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const r = await api.proposeSession(match.id, { skillId, teacherId, startsAt: new Date(startsAt).toISOString(), durationMin, note, meetingUrl })
      toast('Session proposed')
      onCreated(r.session)
      onClose()
    } catch (err) {
      toast((err as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-3 p-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="who">Who teaches</label>
          <select id="who" className="input" value={teacherId} onChange={(e) => changeTeacher(e.target.value)}>
            {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="skill">Skill</label>
          <select id="skill" className="input" value={skillId} onChange={(e) => setSkillId(e.target.value)}>
            {skills.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="when">When</label>
        <input id="when" type="datetime-local" className="input" value={startsAt} min={toLocalInput(new Date())} onChange={(e) => setStartsAt(e.target.value)} required />
      </div>
      <div>
        <label className="label" htmlFor="dur">Length</label>
        <select id="dur" className="input" value={durationMin} onChange={(e) => setDuration(Number(e.target.value))}>
          {[30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} minutes</option>)}
        </select>
      </div>
      <input className="input" placeholder="Note, e.g. what to prepare (optional)" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
      <div>
        <input className="input" type="url" placeholder="Video call link (optional)" maxLength={300} value={meetingUrl} onChange={(e) => setMeetingUrl(e.target.value)} aria-label="Video call link" />
        <CreateMeetHint />
      </div>
      <div className="flex gap-2">
        <button className="btn-primary !py-2" disabled={busy}>{busy ? 'Sending…' : 'Propose'}</button>
        <button type="button" className="btn-ghost !py-2" onClick={onClose}>Cancel</button>
      </div>
    </form>
  )
}

export default function Chat() {
  const { matchId = '' } = useParams()
  const { user } = useAuth()
  const { refresh } = useSummary()
  const toast = useToast()
  const [match, setMatch] = useState<MatchSummary | null>(null)
  const [missing, setMissing] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[] | null>(null)
  const [sessions, setSessions] = useState<SessionItem[]>([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [planning, setPlanning] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    api.matches().then((r) => {
      const m = r.matches.find((x) => x.id === matchId)
      if (m) setMatch(m)
      else setMissing(true)
    }).catch(() => setMissing(true))
  }, [matchId])

  const load = useCallback(async () => {
    try {
      const [m, s] = await Promise.all([api.messages(matchId), api.sessions()])
      setMessages(m.messages)
      setSessions(s.sessions.filter((x) => x.matchId === matchId))
      refresh()
    } catch {
      /* transient network errors are retried by the next poll */
    }
  }, [matchId, refresh])

  useEffect(() => {
    if (missing) return
    load()
    const t = setInterval(load, 5000)
    return () => clearInterval(t)
  }, [load, missing])

  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }, [messages?.length])

  if (missing) return <NotFound />
  if (!match || !messages || !user) return <Spinner />

  const send = async (e: FormEvent) => {
    e.preventDefault()
    const body = text.trim()
    if (!body) return
    setSending(true)
    try {
      const r = await api.sendMessage(matchId, body)
      setMessages((l) => [...(l ?? []), r.message])
      setText('')
    } catch (err) {
      toast((err as Error).message, 'error')
    } finally {
      setSending(false)
    }
  }

  const upsertSession = (s: SessionItem) => {
    setSessions((l) => (l.some((x) => x.id === s.id) ? l.map((x) => (x.id === s.id ? s : x)) : [...l, s]))
    refresh()
  }

  const other = match.user
  const lastMineIdx = messages.map((m) => m.senderId).lastIndexOf(user.id)

  return (
    <div className="page">
      <div className="mb-5 flex items-center gap-4">
        <Link to="/matches" className="btn-ghost !px-3" aria-label="Back to matches"><ArrowLeft className="h-5 w-5" /></Link>
        <Avatar name={other.name} />
        <div>
          <h1 className="text-xl font-bold">{other.name}</h1>
          <Link to={`/u/${other.username}`} className="text-sm text-brand-600 hover:underline dark:text-brand-400">@{other.username}</Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
        <section className="card flex h-[68vh] flex-col" aria-label="Conversation">
          <div ref={box} className="flex-1 space-y-2 overflow-y-auto p-4">
            {messages.length === 0 && <p className="py-10 text-center text-slate-500">Say hello and suggest a time to swap.</p>}
            {messages.map((m, i) => {
              const mine = m.senderId === user.id
              return (
                <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                  <p className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2 text-sm ${mine ? 'rounded-br-md bg-brand-600 text-white' : 'rounded-bl-md bg-slate-100 dark:bg-slate-800'}`}>{m.text}</p>
                  <span className="mt-0.5 text-[11px] text-slate-500">
                    {new Date(m.createdAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                    {mine && i === lastMineIdx && m.readAt && ' · Seen'}
                  </span>
                </div>
              )
            })}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-slate-200 p-3 dark:border-slate-800">
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message…" maxLength={1000} aria-label="Message" />
            <button className="btn-primary" disabled={sending || !text.trim()}>Send</button>
          </form>
        </section>

        <aside className="space-y-4" aria-label="Sessions with this person">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Sessions</h2>
            {!planning && <button className="btn-accent !py-2" onClick={() => setPlanning(true)}>Plan a session</button>}
          </div>
          {planning && <ProposeForm match={match} myId={user.id} mySkills={user.teach} onCreated={upsertSession} onClose={() => setPlanning(false)} />}
          {sessions.length === 0 && !planning && <p className="text-sm text-slate-500">No sessions yet. Plan one to turn this match into a real swap.</p>}
          {[...sessions].sort((a, b) => +new Date(b.startsAt) - +new Date(a.startsAt)).map((s) => (
            <SessionCard key={s.id} session={s} myId={user.id} onChange={upsertSession} />
          ))}
        </aside>
      </div>
    </div>
  )
}
