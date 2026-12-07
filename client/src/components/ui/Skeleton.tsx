import { cn } from '../../utils/cn';

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-navy-100 motion-reduce:animate-none', className)} />;
}

/** Placeholder for a list of ticket rows/cards. */
export function TicketListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading tickets" className="divide-y divide-navy-100 rounded-xl border border-navy-100 bg-white shadow-card">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 p-4">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-3/4" />
          </div>
          <Skeleton className="hidden h-6 w-20 sm:block" />
          <Skeleton className="h-6 w-24" />
        </div>
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}
