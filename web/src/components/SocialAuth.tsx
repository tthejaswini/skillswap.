const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.4a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.8z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.5 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.4 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.4a12 12 0 0 0 0 10.8l4-3.1z" />
    <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.900 4.8 12 4.8z" />
  </svg>
)

const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
    <path d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.1 3.3 9.4 7.900 10.900.6.1.8-.2.8-.6v-2c-3.200.7-3.900-1.400-3.900-1.400-.5-1.300-1.300-1.700-1.300-1.700-1-.7.1-.7.1-.7 1.200.1 1.800 1.200 1.800 1.200 1 1.800 2.700 1.300 3.300 1 .1-.7.4-1.300.7-1.600-2.600-.3-5.300-1.300-5.300-5.700 0-1.300.5-2.300 1.200-3.100-.1-.3-.5-1.500.1-3.100 0 0 1-.3 3.200 1.200a11 11 0 0 1 5.800 0c2.200-1.500 3.200-1.200 3.200-1.200.6 1.600.2 2.800.1 3.100.7.800 1.200 1.800 1.200 3.100 0 4.400-2.700 5.400-5.300 5.700.4.400.8 1.100.8 2.200v3.200c0 .4.2.7.8.6A11.500 11.500 0 0 0 23.500 12 11.500 11.500 0 0 0 12 .5z" />
  </svg>
)

const btn = 'btn-secondary w-full justify-center gap-3 !py-2.5 font-semibold'

/** "Continue with Google / GitHub". These are full-page links: the provider's consent screen takes over. */
export function SocialAuth() {
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <a href="/api/auth/google" className={btn}><GoogleIcon /> Google</a>
        <a href="/api/auth/github" className={btn}><GitHubIcon /> GitHub</a>
      </div>
      <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" /> or use your email <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  )
}

const MESSAGES: Record<string, string> = {
  not_configured: 'That sign-in option isn’t set up on this server yet. Use email and password for now.',
  cancelled: 'Sign-in was cancelled.',
  failed: 'We couldn’t sign you in with that account. Please try again.',
  unknown_provider: 'Unknown sign-in option.',
}
export const oauthMessage = (code: string | null) => (code ? MESSAGES[code] ?? MESSAGES.failed : '')
