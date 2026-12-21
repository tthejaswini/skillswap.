import { Link } from 'react-router-dom'
import { Logo } from './Logo'

const col = 'text-sm text-slate-600 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400'

export function Footer() {
  return (
    <footer className="mt-10 border-t border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-900/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-slate-600 dark:text-slate-400">Teach what you know, learn what you love. A free skill exchange powered by people.</p>
        </div>
        <nav aria-label="Product" className="space-y-2.5">
          <p className="text-sm font-bold">Product</p>
          <Link to="/people" className={`block ${col}`}>Explore people</Link>
          <Link to="/discover" className={`block ${col}`}>Discover</Link>
          <Link to="/register" className={`block ${col}`}>Get started</Link>
        </nav>
        <nav aria-label="Company" className="space-y-2.5">
          <p className="text-sm font-bold">Company</p>
          <Link to="/about" className={`block ${col}`}>About</Link>
          <Link to="/contact" className={`block ${col}`}>Contact</Link>
        </nav>
        <nav aria-label="Account" className="space-y-2.5">
          <p className="text-sm font-bold">Account</p>
          <Link to="/login" className={`block ${col}`}>Log in</Link>
          <Link to="/profile" className={`block ${col}`}>My profile</Link>
        </nav>
      </div>
      <div className="border-t border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800">© {new Date().getFullYear()} SkillSwap. Made with care.</div>
    </footer>
  )
}
