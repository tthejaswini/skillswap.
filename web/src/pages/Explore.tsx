import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { useToast } from '../components/Toast'
import { PersonCard } from '../components/PersonCard'
import { PersonCardSkeleton } from '../components/Skeleton'
import { EmptyState, ErrorNote } from '../components/ui'
import { CategoryIcon } from '../lib/categories'
import type { DirectoryPerson } from '../lib/types'

export default function Explore() {
  const { user } = useAuth()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const category = params.get('category') ?? ''
  const [text, setText] = useState(params.get('q') ?? '')
  const [q, setQ] = useState(text)
  const [categories, setCategories] = useState<string[]>([])
  const [people, setPeople] = useState<DirectoryPerson[] | null>(null)
  const [total, setTotal] = useState(0)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')
  const [shown, setShown] = useState(12)

  useEffect(() => {
    api.skills().then((r) => setCategories(r.categories)).catch(() => {})
  }, [])

  // wait for a pause in typing before searching
  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 250)
    return () => clearTimeout(t)
  }, [text])

  useEffect(() => {
    setPeople(null)
    setShown(12)
    setError('')
    api.people({ q, category, limit: 48 }).then((r) => { setPeople(r.people); setTotal(r.total) }).catch((e) => setError(e.message))
  }, [q, category, user?.id])

  const setCategory = (c: string) => {
    const next = new URLSearchParams(params)
    if (c) next.set('category', c); else next.delete('category')
    setParams(next, { replace: true })
  }

  const connect = async (p: DirectoryPerson) => {
    setBusyId(p.id)
    try {
      const r = await api.swipe(p.id, 'like')
      if (r.matched) {
        toast(`It’s a match with ${p.name.split(' ')[0]}!`)
        const fresh = await api.people({ q, category, limit: 48 })
        setPeople(fresh.people)
      } else {
        toast(`Request sent to ${p.name.split(' ')[0]}`)
        setPeople((l) => l?.map((x) => (x.id === p.id ? { ...x, status: 'liked' } : x)) ?? null)
      }
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusyId('')
    }
  }

  const pill = (on: boolean) => `inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition ${on ? 'bg-brand-600 text-white shadow-sm' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:-translate-y-0.5 hover:ring-brand-300 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'}`

  return (
    <div className="page !pt-6 sm:!pt-10">
      <p className="eyebrow">Explore</p>
      <h1 className="page-title mt-1">Find someone to swap with</h1>
      <p className="mt-2 hidden max-w-2xl text-slate-600 sm:block dark:text-slate-400">Search by name or skill, or browse by what people teach. Connect with the ones you like.</p>

      <div className="sticky top-[4.3rem] z-30 -mx-4 mt-4 space-y-3 border-b border-slate-200/70 bg-[#f7f7fd]/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 dark:border-slate-800 dark:bg-[#0b0d17]/90">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input className="input !pl-11" placeholder="Search people or skills, e.g. guitar, Python…" value={text} onChange={(e) => setText(e.target.value)} aria-label="Search people or skills" />
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden" role="group" aria-label="Filter by category taught">
          <button onClick={() => setCategory('')} aria-pressed={!category} className={pill(!category)}>All</button>
          {categories.map((c) => (
            <button key={c} onClick={() => setCategory(c)} aria-pressed={category === c} className={pill(category === c)}>
              <CategoryIcon category={c} /> {c}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="mt-6"><ErrorNote>{error}</ErrorNote></div>}

      {people && people.length > 0 && (
        <p className="mt-5 text-sm font-medium text-slate-600 dark:text-slate-400" aria-live="polite">
          {total} {total === 1 ? 'person' : 'people'}{category && <> teaching <b className="text-slate-900 dark:text-slate-100">{category}</b></>}{q && <> matching “{q}”</>}
        </p>
      )}

      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {people === null && !error && Array.from({ length: 6 }).map((_, i) => <PersonCardSkeleton key={i} />)}
        {people?.slice(0, shown).map((p, i) => <PersonCard key={p.id} person={p} loggedIn={!!user} busy={busyId === p.id} onConnect={connect} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }} />)}
      </div>

      {people && people.length === 0 && (
        <div className="mt-6"><EmptyState title="No one found" text="Try a different word, or clear the category filter." action={<button className="btn-secondary" onClick={() => { setText(''); setCategory('') }}>Clear filters</button>} /></div>
      )}
      {people && people.length > shown && (
        <div className="mt-8 text-center">
          <button className="btn-secondary" onClick={() => setShown((n) => n + 12)}>Show more people ({people.length - shown} left)</button>
        </div>
      )}
    </div>
  )
}
