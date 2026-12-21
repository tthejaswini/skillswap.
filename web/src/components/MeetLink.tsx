import { ExternalLink } from 'lucide-react'

export const GOOGLE_MEET_NEW = 'https://meet.google.com/new'

/** Google Meet cannot be created for someone without their Google sign-in, so we open Meet's "new meeting" page. */
export function CreateMeetHint() {
  return (
    <p className="mt-1 text-xs text-slate-500">
      <a href={GOOGLE_MEET_NEW} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
        Create a Google Meet <ExternalLink className="inline h-3 w-3" />
      </a>{' '}
      then paste the link here. Zoom, Teams or any https link works too.
    </p>
  )
}
