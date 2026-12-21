import { useEffect, useState, type ReactNode } from 'react'
import { ArrowLeftRight, Sparkles, CalendarDays, MessageCircle, PenLine, Star, Video, Handshake, type LucideIcon } from 'lucide-react'
import { Avatar } from './Avatar'
import { SkillChip } from './SkillChip'
import { SwapScene } from './Illustrations'

const sk = (name: string, category: string) => ({ id: name, name, category })

const label = 'text-[11px] font-bold uppercase tracking-widest text-slate-500'

function Bubble({ mine, children }: { mine?: boolean; children: ReactNode }) {
  return (
    <div className={`animate-pop max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${mine ? 'ml-auto rounded-br-md bg-brand-600 text-white' : 'rounded-bl-md bg-slate-100 dark:bg-slate-800'}`}>{children}</div>
  )
}

const STEPS: { key: string; title: string; caption: string; Icon: LucideIcon; body: ReactNode }[] = [
  {
    key: 'idea', title: 'The idea', Icon: Sparkles,
    caption: 'No fees. You teach one thing, you learn another.',
    body: <SwapScene className="mx-auto w-full max-w-[min(26rem,48vh)]" />,
  },
  {
    key: 'skills', title: 'Add skills', Icon: PenLine,
    caption: 'List what you can teach and what you want to learn.',
    body: (
      <div className="space-y-4">
        <div><p className={label}>I can teach</p><div className="mt-2 flex flex-wrap gap-2"><SkillChip skill={sk('Python', 'Programming')} /><SkillChip skill={sk('Machine Learning', 'Data & AI')} /></div></div>
        <div><p className={label}>I want to learn</p><div className="mt-2 flex flex-wrap gap-2"><SkillChip skill={sk('Guitar', 'Music')} /><SkillChip skill={sk('Spanish', 'Languages')} /></div></div>
      </div>
    ),
  },
  {
    key: 'match', title: 'Get matched', Icon: Handshake,
    caption: 'We pair you with people whose skills line up with yours.',
    body: (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="text-center"><Avatar name="You" size="md" /><p className="mt-1 text-xs font-semibold">You</p></div>
          <div className="flex flex-1 flex-col items-center gap-1 text-brand-600"><ArrowLeftRight className="h-6 w-6 animate-pulse" /><span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">Two-way swap</span></div>
          <div className="text-center"><Avatar name="Diya Singh" size="md" /><p className="mt-1 text-xs font-semibold">Diya</p></div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div><p className={label}>You teach</p><div className="mt-1.5"><SkillChip skill={sk('Python', 'Programming')} /></div></div>
          <div><p className={label}>Diya teaches</p><div className="mt-1.5"><SkillChip skill={sk('Guitar', 'Music')} /></div></div>
        </div>
      </div>
    ),
  },
  {
    key: 'chat', title: 'Chat', Icon: MessageCircle,
    caption: 'Say hello and agree on what to cover.',
    body: (
      <div className="space-y-2.5">
        <Bubble>Hi! I can teach you Guitar basics</Bubble>
        <Bubble mine>Amazing! I’ll show you Python in return</Bubble>
        <Bubble>Perfect. Does Tuesday evening work?</Bubble>
      </div>
    ),
  },
  {
    key: 'meet', title: 'Meet & rate', Icon: Video,
    caption: 'Meet on any video link, then rate each other.',
    body: (
      <div className="space-y-3">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
          <CalendarDays className="h-5 w-5 text-brand-600" />
          <div className="text-sm"><p className="font-semibold">Guitar basics with Diya</p><p className="text-xs text-slate-500">Tue 6:00 PM · 60 min</p></div>
        </div>
        <span className="btn-accent pointer-events-none !py-2 text-sm"><Video className="h-4 w-4" /> Join video call</span>
        <div className="flex items-center gap-1" aria-label="5 star rating">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" style={{ animation: `pop .35s ${i * 90}ms both` }} />)}<span className="ml-2 text-xs text-slate-500">“Great teacher!”</span></div>
      </div>
    ),
  },
]

/** A click-through preview of how SkillSwap works. Advances by itself until the visitor takes over. */
export function HeroDemo() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setI((n) => (n + 1) % STEPS.length), 4200)
    return () => clearInterval(t)
  }, [paused])

  const step = STEPS[i]
  return (
    <div
      className="card relative overflow-hidden shadow-lift transition-transform duration-200 ease-out will-change-transform"
      style={{ transform: `perspective(900px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)` }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => { setPaused(false); setTilt({ x: 0, y: 0 }) }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 6, y: -((e.clientY - r.top) / r.height - 0.5) * 6 })
      }}
    >
      <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        
      </div>
      <div role="tablist" aria-label="Steps" className="grid grid-cols-5 border-b border-slate-200 dark:border-slate-800">
        {STEPS.map((s, n) => (
          <button key={s.key} role="tab" aria-selected={n === i} onClick={() => { setI(n); setPaused(true) }}
            className={`relative flex flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-semibold transition sm:text-xs ${n === i ? 'text-brand-700 dark:text-brand-300' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>
            <s.Icon className="h-4 w-4" aria-hidden="true" />{s.title}
            {n === i && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-brand-600" />}
          </button>
        ))}
      </div>
      <div key={step.key} className="animate-fade-in p-5 [min-height:clamp(13rem,36vh,23rem)]" role="tabpanel">
        <p className="mb-4 text-sm font-medium text-slate-600 dark:text-slate-300">{step.caption}</p>
        {step.body}
      </div>
    </div>
  )
}
