/** Our own illustrations (SVG), drawn for SkillSwap. */

function Person({ x, skin, shirt, hair }: { x: number; skin: string; shirt: string; hair: string }) {
  return (
    <g transform={`translate(${x} 96)`}>
      <ellipse cx="0" cy="118" rx="46" ry="7" className="fill-slate-900/10 dark:fill-black/30" />
      <path d="M-40 116c0-34 16-54 40-54s40 20 40 54z" fill={shirt} />
      <rect x="-9" y="48" width="18" height="18" rx="6" fill={skin} />
      <circle cx="0" cy="30" r="26" fill={skin} />
      <path d="M-27 28c0-20 12-30 27-30s27 10 27 30c-6-12-16-17-27-17s-21 5-27 17z" fill={hair} />
      <circle cx="-9" cy="32" r="2.6" fill="#1e293b" /><circle cx="9" cy="32" r="2.6" fill="#1e293b" />
      <path d="M-8 43q8 7 16 0" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </g>
  )
}

function Bubble({ x, y, tint, children }: { x: number; y: number; tint: string; children: React.ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-48" y="-26" width="96" height="46" rx="16" className="fill-white stroke-slate-200 dark:fill-slate-800 dark:stroke-slate-700" strokeWidth="1.5" />
      <path d="M-8 20l8 12 8-12z" className="fill-white dark:fill-slate-800" />
      <circle cx="-27" cy="-3" r="13" fill={tint} opacity=".18" />
      {children}
    </g>
  )
}

/** Two people trading skills: the heart of the product in one picture. */
export function SwapScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 270" className={className} role="img" aria-label="Two people swapping skills: one teaches guitar, the other teaches Python">
      <defs>
        <linearGradient id="sw-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6d5cf6" stopOpacity=".16" /><stop offset="1" stopColor="#ff7a59" stopOpacity=".16" /></linearGradient>
        <linearGradient id="sw-arrow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6d5cf6" /><stop offset="1" stopColor="#ff7a59" /></linearGradient>
      </defs>
      <rect x="6" y="6" width="408" height="258" rx="28" fill="url(#sw-bg)" />
      <circle cx="60" cy="58" r="3" className="fill-brand-400" /><circle cx="360" cy="40" r="4" className="fill-accent-400" /><circle cx="388" cy="204" r="3" className="fill-brand-400" />

      <Person x={105} skin="#f2c9a5" shirt="#6d5cf6" hair="#2b2350" />
      <Person x={315} skin="#c98f64" shirt="#ff7a59" hair="#1b1b2b" />

      <Bubble x={105} y={62} tint="#6d5cf6">
        <text x="-27" y="3" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6d5cf6">{'</>'}</text>
        <text x="8" y="3" textAnchor="middle" fontSize="11" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">Python</text>
      </Bubble>
      <Bubble x={315} y={62} tint="#ff7a59">
        <path d="M-31 7V-9l12-3v16" stroke="#ff7a59" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="-33" cy="8" r="3.2" fill="#ff7a59" /><circle cx="-21" cy="5" r="3.2" fill="#ff7a59" />
        <text x="12" y="3" textAnchor="middle" fontSize="11" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">Guitar</text>
      </Bubble>

      <g fill="none" stroke="url(#sw-arrow)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M160 150q50-36 100 0" /><path d="M248 140l12 10-15 5" />
        <path d="M260 186q-50 36-100 0" /><path d="M172 196l-12-10 15-5" />
      </g>
      <g transform="translate(210 168)">
        <circle r="17" className="fill-white stroke-slate-200 dark:fill-slate-800 dark:stroke-slate-700" strokeWidth="1.5" />
        <path d="M0 8C-12 0-9-9-4.500-9c2 0 3.500 1.200 4.500 3 1-1.800 2.500-3 4.500-3C9-9 12 0 0 8z" fill="#ff7a59" />
      </g>

      <g transform="translate(30 232)">
        <rect width="360" height="24" rx="12" className="fill-white/80 dark:fill-slate-800/80" />
        <text x="180" y="16" textAnchor="middle" fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">You teach what you know. They teach what you love.</text>
      </g>
    </svg>
  )
}

/** Video-call scene used on the call-to-action screen. */
export function MeetScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 200" className={className} role="img" aria-label="A video call between two learners">
      <rect x="10" y="14" width="280" height="160" rx="18" className="fill-white/90 dark:fill-slate-800/90" />
      <rect x="10" y="14" width="280" height="26" rx="18" className="fill-white/60" />
      <circle cx="30" cy="27" r="4" fill="#fb7185" /><circle cx="44" cy="27" r="4" fill="#fbbf24" /><circle cx="58" cy="27" r="4" fill="#34d399" />
      {[[80, '#6d5cf6', '#f2c9a5'], [210, '#ff7a59', '#c98f64']].map(([cx, shirt, skin]) => (
        <g key={String(cx)} transform={`translate(${cx} 100)`}>
          <rect x="-52" y="-46" width="104" height="100" rx="14" fill={String(shirt)} opacity=".14" />
          <path d="M-30 54c0-24 12-38 30-38s30 14 30 38z" fill={String(shirt)} />
          <circle cy="-8" r="20" fill={String(skin)} />
          <path d="M-20-9c0-14 9-21 20-21s20 7 20 21c-5-8-12-12-20-12s-15 4-20 12z" fill="#2b2350" />
        </g>
      ))}
      <g transform="translate(150 160)"><rect x="-44" y="-12" width="88" height="24" rx="12" fill="#10b981" /><text textAnchor="middle" y="4" fontSize="11" fontWeight="800" fill="#fff">Join call</text></g>
    </svg>
  )
}
