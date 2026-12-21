import { BarChart3, Briefcase, Camera, ChefHat, Code2, Compass, FlaskConical, HeartPulse, Languages, Music, Palette, Puzzle, Sparkles, type LucideIcon } from 'lucide-react'

// Icon and color for each skill category.
export const CATEGORY_STYLE: Record<string, { Icon: LucideIcon; from: string; to: string }> = {
  Programming: { Icon: Code2, from: 'from-sky-500', to: 'to-indigo-600' },
  'Data & Office': { Icon: BarChart3, from: 'from-emerald-500', to: 'to-teal-600' },
  Design: { Icon: Palette, from: 'from-fuchsia-500', to: 'to-pink-600' },
  Creative: { Icon: Camera, from: 'from-rose-500', to: 'to-orange-500' },
  Music: { Icon: Music, from: 'from-violet-500', to: 'to-purple-700' },
  Languages: { Icon: Languages, from: 'from-amber-500', to: 'to-orange-600' },
  'Business & Career': { Icon: Briefcase, from: 'from-slate-600', to: 'to-slate-800' },
  'Academics & Science': { Icon: FlaskConical, from: 'from-cyan-500', to: 'to-blue-600' },
  'Health & Wellness': { Icon: HeartPulse, from: 'from-lime-500', to: 'to-green-600' },
  'Food & Home': { Icon: ChefHat, from: 'from-orange-500', to: 'to-red-500' },
  'Games & Hobbies': { Icon: Puzzle, from: 'from-indigo-500', to: 'to-violet-700' },
  'Life Skills': { Icon: Compass, from: 'from-teal-500', to: 'to-cyan-600' },
}
export const categoryStyle = (c: string) => CATEGORY_STYLE[c] ?? { Icon: Sparkles, from: 'from-brand-500', to: 'to-brand-700' }

export function CategoryIcon({ category, className = 'h-4 w-4' }: { category: string; className?: string }) {
  const { Icon } = categoryStyle(category)
  return <Icon className={className} aria-hidden="true" />
}
