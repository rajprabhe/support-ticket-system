import { cn } from '../../utils/cn';

export interface DistributionItem {
  label: string;
  value: number;
  barClassName: string;
}

/** Horizontal bar breakdown. Values are printed next to every bar, so colour is never the only signal. */
export function DistributionChart({ items, emptyLabel = 'No tickets yet.' }: { items: DistributionItem[]; emptyLabel?: string }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  if (total === 0) return <p className="text-sm text-navy-500">{emptyLabel}</p>;

  return (
    <ul className="space-y-3">
      {items.map((item) => {
        const percent = Math.round((item.value / total) * 100);
        return (
          <li key={item.label}>
            <div className="mb-1 flex items-baseline justify-between text-sm">
              <span className="font-medium text-navy-800">{item.label}</span>
              <span className="tabular text-navy-600">
                {item.value} <span className="text-navy-400">({percent}%)</span>
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-navy-100" role="presentation">
              <div className={cn('h-full rounded-full', item.barClassName)} style={{ width: `${percent}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
