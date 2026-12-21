import { avatarClass, initials } from '../lib/style'

export function Avatar({ name, seed, size = 'md' }: { name: string; seed?: string; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const dim = { sm: 'h-9 w-9 text-sm', md: 'h-12 w-12 text-base', lg: 'h-16 w-16 text-xl', xl: 'h-24 w-24 text-3xl' }[size]
  return (
    <span
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full bg-gradient-to-br font-bold text-white ${dim} ${avatarClass(seed ?? name)}`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  )
}
