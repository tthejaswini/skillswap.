// Icon and color for each skill category, so browsing feels visual.
export const CATEGORY_STYLE: Record<string, { icon: string; from: string; to: string }> = {
  Programming: { icon: '💻', from: 'from-sky-500', to: 'to-indigo-600' },
  'Data & Office': { icon: '📊', from: 'from-emerald-500', to: 'to-teal-600' },
  Design: { icon: '🎨', from: 'from-fuchsia-500', to: 'to-pink-600' },
  Creative: { icon: '📸', from: 'from-rose-500', to: 'to-orange-500' },
  Music: { icon: '🎵', from: 'from-violet-500', to: 'to-purple-700' },
  Languages: { icon: '🗣️', from: 'from-amber-500', to: 'to-orange-600' },
  'Business & Career': { icon: '💼', from: 'from-slate-600', to: 'to-slate-800' },
  'Academics & Science': { icon: '🔬', from: 'from-cyan-500', to: 'to-blue-600' },
  'Health & Wellness': { icon: '🧘', from: 'from-lime-500', to: 'to-green-600' },
  'Food & Home': { icon: '🍳', from: 'from-orange-500', to: 'to-red-500' },
  'Games & Hobbies': { icon: '♟️', from: 'from-indigo-500', to: 'to-violet-700' },
  'Life Skills': { icon: '🧭', from: 'from-teal-500', to: 'to-cyan-600' },
}
export const categoryStyle = (c: string) => CATEGORY_STYLE[c] ?? { icon: '✨', from: 'from-brand-500', to: 'to-brand-700' }
