import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce';
import type { ListFilters } from '../../hooks/useListFilters';
import { SortField, SortOrder, TICKET_PRIORITIES, TICKET_STATUSES, TicketPriority, TicketStatus } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

interface TicketFilterBarProps {
  filters: ListFilters;
  onChange: (patch: Partial<ListFilters>) => void;
  onClear: () => void;
  hasActiveFilters: boolean;
}

const SORT_OPTIONS: { value: string; label: string; sortBy: SortField; order: SortOrder }[] = [
  { value: 'createdAt:desc', label: 'Newest first', sortBy: 'createdAt', order: 'desc' },
  { value: 'createdAt:asc', label: 'Oldest first', sortBy: 'createdAt', order: 'asc' },
  { value: 'updatedAt:desc', label: 'Recently updated', sortBy: 'updatedAt', order: 'desc' },
  { value: 'updatedAt:asc', label: 'Least recently updated', sortBy: 'updatedAt', order: 'asc' },
];

export function TicketFilterBar({ filters, onChange, onClear, hasActiveFilters }: TicketFilterBarProps) {
  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput, 400);
  const debouncedRef = useRef(debouncedSearch);
  debouncedRef.current = debouncedSearch;

  // Push the debounced value to the URL/query (only when it actually differs)
  useEffect(() => {
    if (debouncedSearch.trim() !== filters.search) onChange({ search: debouncedSearch.trim() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Keep the input in step when filters change from outside (Clear filters, back button)
  // (skipped when the URL merely caught up with what the user typed, so keystrokes are never overwritten)
  useEffect(() => {
    setSearchInput((current) => (filters.search === debouncedRef.current.trim() ? current : filters.search));
  }, [filters.search]);

  return (
    <div className="rounded-xl border border-navy-100 bg-white p-4 shadow-card">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto] lg:items-end">
        <Input
          label="Search tickets"
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search title or description…"
          hint="Typo-tolerant search across ticket titles and descriptions."
          maxLength={100}
          leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
          containerClassName="sm:col-span-2 lg:col-span-1"
        />
        <Select
          label="Status"
          value={filters.status}
          onChange={(event) => onChange({ status: event.target.value as TicketStatus | '' })}
        >
          <option value="">All statuses</option>
          {TICKET_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </Select>
        <Select
          label="Priority"
          value={filters.priority}
          onChange={(event) => onChange({ priority: event.target.value as TicketPriority | '' })}
        >
          <option value="">All priorities</option>
          {TICKET_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </Select>
        <Select
          label="Sort by"
          value={`${filters.sortBy}:${filters.order}`}
          onChange={(event) => {
            const option = SORT_OPTIONS.find((item) => item.value === event.target.value);
            if (option) onChange({ sortBy: option.sortBy, order: option.order });
          }}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Button
          variant="ghost"
          onClick={() => {
            setSearchInput('');
            onClear();
          }}
          disabled={!hasActiveFilters && searchInput === ''}
          leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
        >
          Clear filters
        </Button>
      </div>
    </div>
  );
}
