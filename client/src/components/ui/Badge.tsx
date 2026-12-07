import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import type { TicketPriority, TicketStatus } from '../../types';
import { cn } from '../../utils/cn';

const statusStyles: Record<TicketStatus, { badge: string; dot: string }> = {
  Open: { badge: 'bg-sky-50 text-sky-800 ring-sky-200', dot: 'bg-sky-500' },
  'In Progress': { badge: 'bg-amber-50 text-amber-900 ring-amber-200', dot: 'bg-amber-500' },
  Resolved: { badge: 'bg-emerald-50 text-emerald-800 ring-emerald-200', dot: 'bg-emerald-500' },
};

export function StatusBadge({ status, className }: { status: TicketStatus; className?: string }) {
  const style = statusStyles[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        style.badge,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', style.dot)} aria-hidden="true" />
      {status}
    </span>
  );
}

const priorityStyles: Record<TicketPriority, { text: string; Icon: typeof ArrowUp }> = {
  Low: { text: 'text-navy-600 border-navy-200', Icon: ArrowDown },
  Medium: { text: 'text-orange-700 border-orange-200', Icon: Minus },
  High: { text: 'text-red-700 border-red-200', Icon: ArrowUp },
};

export function PriorityBadge({ priority, className }: { priority: TicketPriority; className?: string }) {
  const { text, Icon } = priorityStyles[priority];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-md border bg-white px-2 py-0.5 text-xs font-medium',
        text,
        className,
      )}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {priority}
    </span>
  );
}
