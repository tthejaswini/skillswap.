import { useEffect, useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { api } from '../lib/api'
import type { CommunityQuestion } from '../lib/types'

/** Lets visitors ask their own question; it joins the list right away. */
export function AskBox() {
  const [text, setText] = useState('')
  const [list, setList] = useState<CommunityQuestion[]>([])
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => { api.questions().then((r) => setList(r.questions)).catch(() => {}) }, [])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true); setMsg(null)
    try {
      const r = await api.ask(text)
      setList((l) => (l.some((q) => q.id === r.question.id) ? l : [r.question, ...l]))
      setText('')
      setMsg({ ok: true, text: r.duplicate ? 'Someone already asked this. It’s in the list below.' : 'Thanks! Your question is added below.' })
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message })
    } finally { setBusy(false) }
  }

  return (
    <div className="mt-[1.6vh]">
      <form onSubmit={submit} className="card flex items-center gap-2 p-1.5 pl-4 focus-within:ring-2 focus-within:ring-brand-500/40">
        <label htmlFor="ask" className="sr-only">Ask your own question</label>
        <input id="ask" value={text} onChange={(e) => setText(e.target.value)} maxLength={200} required minLength={5} placeholder="Can’t find your answer? Ask a question…" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" />
        <button className="btn-primary !px-4 !py-2" disabled={busy}><Send className="h-4 w-4" aria-hidden="true" /> {busy ? 'Sending' : 'Ask'}</button>
      </form>
      {msg && <p role="status" className={`mt-1.5 text-xs font-medium ${msg.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>{msg.text}</p>}
      {list.length > 0 && (
        <div className="mt-2 max-h-[clamp(3.2rem,12vh,9rem)] space-y-2 overflow-y-auto pr-1" aria-label="Questions from visitors">
          {list.map((q) => (
            <details key={q.id} className="card group px-4 py-2.5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
                <span className="truncate">{q.text}</span>
                {!q.answer && <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">New</span>}
              </summary>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{q.answer || 'Thanks for asking. We’ll add an answer soon.'}</p>
            </details>
          ))}
        </div>
      )}
    </div>
  )
}
