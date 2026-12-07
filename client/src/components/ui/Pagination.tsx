import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

function pageWindow(page: number, totalPages: number): number[] {
  const size = Math.min(5, totalPages);
  let start = Math.max(1, page - Math.floor(size / 2));
  const end = Math.min(totalPages, start + size - 1);
  start = Math.max(1, end - size + 1);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

export function Pagination({ page, totalPages, total, limit, onPageChange }: PaginationProps) {
  if (total === 0) return null;
  const from = (page - 1) * limit + 1;
  const to = Math.min(total, page * limit);

  const pageButton = 'flex h-9 min-w-[36px] items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors';

  return (
    <nav aria-label="Pagination" className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-navy-600 tabular">
        Showing <span className="font-medium text-navy-900">{from}</span>–<span className="font-medium text-navy-900">{to}</span> of{' '}
        <span className="font-medium text-navy-900">{total}</span>
      </p>
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            className={cn(pageButton, 'border border-navy-200 bg-white text-navy-700 hover:bg-navy-50 disabled:opacity-40')}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          {pageWindow(page, totalPages).map((number) => (
            <button
              key={number}
              type="button"
              onClick={() => onPageChange(number)}
              aria-label={`Page ${number}`}
              aria-current={number === page ? 'page' : undefined}
              className={cn(
                pageButton,
                'tabular',
                number === page ? 'bg-indigo-600 text-white' : 'border border-navy-200 bg-white text-navy-700 hover:bg-navy-50',
              )}
            >
              {number}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            aria-label="Next page"
            className={cn(pageButton, 'border border-navy-200 bg-white text-navy-700 hover:bg-navy-50 disabled:opacity-40')}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </nav>
  );
}
