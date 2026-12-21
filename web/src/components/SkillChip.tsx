import type { Skill } from '../lib/types'
import { chipClass } from '../lib/style'

export function SkillChip({ skill, onRemove }: { skill: Skill; onRemove?: () => void }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${chipClass(skill.category)}`}>
      {skill.name}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${skill.name}`} className="-mr-1 rounded-full px-1 leading-none opacity-70 hover:opacity-100">
          ×
        </button>
      )}
    </span>
  )
}

export function SkillList({ skills, empty = 'Nothing yet' }: { skills: Skill[]; empty?: string }) {
  if (!skills.length) return <p className="text-sm text-slate-500 dark:text-slate-400">{empty}</p>
  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((s) => (
        <SkillChip key={s.id} skill={s} />
      ))}
    </div>
  )
}
