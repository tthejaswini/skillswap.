import { Star } from 'lucide-react'

export function Stars({ value, size = 'h-4 w-4' }: { value: number; size?: string }) {
  const n = Math.round(value)
  return (
    <span className="inline-flex gap-0.5 align-middle" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`${size} ${i <= n ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'}`} />
      ))}
    </span>
  )
}

export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          onClick={() => onChange(n)}
          className="transition hover:scale-110"
        >
          <Star className={`h-8 w-8 ${n <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'}`} />
        </button>
      ))}
    </div>
  )
}
