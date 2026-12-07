import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SortField, SortOrder, TICKET_PRIORITIES, TICKET_STATUSES, TicketPriority, TicketStatus } from '../types';

export interface ListFilters {
  search: string;
  status: TicketStatus | '';
  priority: TicketPriority | '';
  sortBy: SortField;
  order: SortOrder;
  page: number;
}

export const DEFAULT_FILTERS: ListFilters = {
  search: '',
  status: '',
  priority: '',
  sortBy: 'createdAt',
  order: 'desc',
  page: 1,
};

function parseFilters(params: URLSearchParams): ListFilters {
  const status = params.get('status') ?? '';
  const priority = params.get('priority') ?? '';
  const sortBy = params.get('sortBy');
  const order = params.get('order');
  const page = Number.parseInt(params.get('page') ?? '1', 10);
  return {
    search: (params.get('search') ?? '').slice(0, 100),
    status: (TICKET_STATUSES as readonly string[]).includes(status) ? (status as TicketStatus) : '',
    priority: (TICKET_PRIORITIES as readonly string[]).includes(priority) ? (priority as TicketPriority) : '',
    sortBy: sortBy === 'updatedAt' ? 'updatedAt' : 'createdAt',
    order: order === 'asc' ? 'asc' : 'desc',
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

/** Keeps list filters in the URL query string so they survive navigation, reloads and the back button. */
export function useListFilters() {
  const [params, setParams] = useSearchParams();
  const paramsKey = params.toString();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const filters = useMemo(() => parseFilters(params), [paramsKey]);

  const update = useCallback(
    (patch: Partial<ListFilters>) => {
      setParams(
        (previous) => {
          const merged = { ...parseFilters(previous), ...patch };
          // Any filter change other than paging goes back to page 1
          if (patch.page === undefined) merged.page = 1;
          const next = new URLSearchParams();
          if (merged.search) next.set('search', merged.search);
          if (merged.status) next.set('status', merged.status);
          if (merged.priority) next.set('priority', merged.priority);
          if (merged.sortBy !== DEFAULT_FILTERS.sortBy) next.set('sortBy', merged.sortBy);
          if (merged.order !== DEFAULT_FILTERS.order) next.set('order', merged.order);
          if (merged.page > 1) next.set('page', String(merged.page));
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const clear = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams]);

  const hasActiveFilters =
    filters.search !== '' ||
    filters.status !== '' ||
    filters.priority !== '' ||
    filters.sortBy !== DEFAULT_FILTERS.sortBy ||
    filters.order !== DEFAULT_FILTERS.order;

  return { filters, update, clear, hasActiveFilters, paramsKey };
}
