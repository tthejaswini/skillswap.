import { useMemo, useState } from 'react'
import type { Skill } from '../lib/types'
import { SkillChip } from './SkillChip'

interface Props {
  label: string
  hint?: string
  all: Skill[]
  selected: string[]
  onChange: (ids: string[]) => void
  max?: number
}

export function SkillPicker({ label, hint, all, selected, onChange, max = 15 }: Props) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const categories = useMemo(() => ['All', ...[...new Set(all.map((s) => s.category))].sort()], [all])
  const byId = useMemo(() => new Map(all.map((s) => [s.id, s])), [all])
  const chosen = selected.map((id) => byId.get(id)).filter((s): s is Skill => Boolean(s))

  const options = all.filter(
    (s) => !selected.includes(s.id) && (category === 'All' || s.category === category) && s.name.toLowerCase().includes(query.trim().toLowerCase()),
  )
  const full = selected.length >= max

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-sm font-semibold">{label}</span>
        <span className="text-xs text-slate-500 dark:text-slate-400">{selected.length}/{max}</span>
      </div>
      {hint && <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">{hint}</p>}

      <div className="mb-3 flex min-h-9 flex-wrap gap-2">
        {chosen.length === 0 && <span className="text-sm text-slate-400">None selected yet</span>}
        {chosen.map((s) => (
          <SkillChip key={s.id} skill={s} onRemove={() => onChange(selected.filter((id) => id !== s.id))} />
        ))}
      </div>

      <input className="input mb-3" placeholder="Search skills…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={`Search ${label}`} />
      <div className="mb-3 flex flex-wrap gap-1.5">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              category === c ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-slate-800">
        {options.length === 0 ? (
          <p className="p-2 text-sm text-slate-500">No matching skills</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {options.map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={full}
                onClick={() => onChange([...selected, s.id])}
                className="rounded-full border border-slate-300 px-3 py-1 text-xs font-medium hover:border-brand-500 hover:bg-brand-50 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-brand-500/10"
              >
                + {s.name}
              </button>
            ))}
          </div>
        )}
      </div>
      {full && <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">You have reached the limit of {max}.</p>}
    </div>
  )
}
