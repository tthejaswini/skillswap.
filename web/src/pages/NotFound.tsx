import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page max-w-md py-20 text-center">
      <p className="text-7xl font-extrabold text-brand-600 dark:text-brand-400">404</p>
      <h1 className="mt-4 text-2xl font-bold">We couldn’t find that page</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">The link may be broken, or the page may have moved.</p>
      <Link to="/" className="btn-primary mt-8">Back to home</Link>
    </div>
  )
}
