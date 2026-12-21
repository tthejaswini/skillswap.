export function Stars({ value, size = 'text-base' }: { value: number; size?: string }) {
  return (
    <span className={`${size} text-amber-500`} aria-label={`${value} out of 5 stars`} role="img">
      {'★'.repeat(Math.round(value))}
      <span className="text-slate-300 dark:text-slate-700">{'★'.repeat(5 - Math.round(value))}</span>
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
          className={`text-3xl leading-none transition hover:scale-110 ${n <= value ? 'text-amber-500' : 'text-slate-300 dark:text-slate-700'}`}
        >
          ★
        </button>
      ))}
    </div>
  )
}
