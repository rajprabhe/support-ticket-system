import { ReactNode } from 'react';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';
import { cn } from '../../utils/cn';

interface StatCardProps {
  label: string;
  value?: number;
  icon: ReactNode;
  tone: 'indigo' | 'sky' | 'amber' | 'emerald';
  isLoading?: boolean;
}

const tones = {
  indigo: 'bg-indigo-50 text-indigo-600',
  sky: 'bg-sky-50 text-sky-600',
  amber: 'bg-amber-50 text-amber-600',
  emerald: 'bg-emerald-50 text-emerald-600',
};

export function StatCard({ label, value, icon, tone, isLoading }: StatCardProps) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-lg', tones[tone])}>{icon}</div>
      <div className="min-w-0">
        <p className="text-sm text-navy-600">{label}</p>
        {isLoading || value === undefined ? (
          <Skeleton className="mt-1.5 h-7 w-12" />
        ) : (
          <p className="tabular text-2xl font-semibold text-navy-900">{value}</p>
        )}
      </div>
    </Card>
  );
}
