import { Ticket } from 'lucide-react';
import { cn } from '../../utils/cn';

export const APP_NAME = 'Helpline';

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
        <Ticket className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className={cn('text-lg font-semibold tracking-tight', light ? 'text-white' : 'text-navy-900')}>{APP_NAME}</span>
    </span>
  );
}
