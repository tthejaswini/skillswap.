export const Skeleton = ({ className = '' }: { className?: string }) => <div className={`skeleton ${className}`} aria-hidden="true" />

export function PersonCardSkeleton() {
  return (
    <div className="card space-y-4 p-5" aria-hidden="true">
      <div className="flex items-center gap-3">
        <Skeleton className="h-12 w-12 !rounded-full" />
        <div className="flex-1 space-y-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-1/3" /></div>
      </div>
      <Skeleton className="h-3 w-full" />
      <div className="flex gap-2"><Skeleton className="h-6 w-16 !rounded-full" /><Skeleton className="h-6 w-20 !rounded-full" /></div>
      <Skeleton className="h-9 w-full" />
    </div>
  )
}
