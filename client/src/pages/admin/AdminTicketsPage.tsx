import { SearchX, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { listAllTickets, updateTicketStatus } from '../../api/admin.api';
import { getErrorMessage } from '../../api/errors';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusDialog } from '../../components/tickets/StatusDialog';
import { TicketFilterBar } from '../../components/tickets/TicketFilterBar';
import { TicketTable } from '../../components/tickets/TicketTable';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Pagination } from '../../components/ui/Pagination';
import { TicketListSkeleton } from '../../components/ui/Skeleton';
import { useListFilters } from '../../hooks/useListFilters';
import { useQuery } from '../../hooks/useQuery';
import { useRealtimeRefresh } from '../../hooks/useRealtime';
import type { Ticket as TicketType, TicketStatus } from '../../types';

const PAGE_SIZE = 10;

export function AdminTicketsPage() {
  const { filters, update, clear, hasActiveFilters, paramsKey } = useListFilters();
  const { data, error, isLoading, refetch } = useQuery(
    () => listAllTickets({ ...filters, limit: PAGE_SIZE }),
    [paramsKey],
  );
  useRealtimeRefresh(() => void refetch({ silent: true }));

  const [ticketForStatus, setTicketForStatus] = useState<TicketType | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // A ticket can be deleted by its owner while this page is open: step back if the page empties.
  useEffect(() => {
    if (data && data.items.length === 0 && filters.page > 1) {
      update({ page: Math.max(1, Math.min(filters.page - 1, data.meta.totalPages)) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const changeStatus = async (status: TicketStatus) => {
    if (!ticketForStatus) return;
    setIsSaving(true);
    try {
      await updateTicketStatus(ticketForStatus.id, status);
      toast.success('Ticket status updated successfully.');
      setTicketForStatus(null);
      await refetch({ silent: true });
    } catch (caught) {
      toast.error(getErrorMessage(caught));
    } finally {
      setIsSaving(false);
    }
  };

  const showError = error !== null && data === null;

  return (
    <div className="space-y-6">
      <PageHeader title="All Tickets" description="Search, filter and manage every ticket submitted by your users." />

      <TicketFilterBar filters={filters} onChange={update} onClear={clear} hasActiveFilters={hasActiveFilters} />

      {showError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isLoading && data === null ? (
        <TicketListSkeleton />
      ) : data && data.items.length > 0 ? (
        <div className="space-y-4" aria-busy={isLoading}>
          <TicketTable tickets={data.items} actions="admin" showCreator onChangeStatus={setTicketForStatus} />
          <Pagination
            page={data.meta.page}
            totalPages={data.meta.totalPages}
            total={data.meta.total}
            limit={data.meta.limit}
            onPageChange={(page) => update({ page })}
          />
        </div>
      ) : hasActiveFilters ? (
        <EmptyState
          icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
          title="No tickets match your filters"
          description="Try a different search term or clear the filters."
        />
      ) : (
        <EmptyState icon={<Ticket className="h-6 w-6" aria-hidden="true" />} title="No tickets yet" description="Tickets will appear here as soon as users submit them." />
      )}

      <StatusDialog ticket={ticketForStatus} isSaving={isSaving} onConfirm={(status) => void changeStatus(status)} onCancel={() => setTicketForStatus(null)} />
    </div>
  );
}
