import { PlusCircle, SearchX, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../../api/errors';
import { deleteTicket, listMyTickets } from '../../api/tickets.api';
import { PageHeader } from '../../components/common/PageHeader';
import { TicketFilterBar } from '../../components/tickets/TicketFilterBar';
import { TicketTable } from '../../components/tickets/TicketTable';
import { buttonClasses } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Pagination } from '../../components/ui/Pagination';
import { TicketListSkeleton } from '../../components/ui/Skeleton';
import { useListFilters } from '../../hooks/useListFilters';
import { useQuery } from '../../hooks/useQuery';
import { useRealtimeRefresh } from '../../hooks/useRealtime';
import type { Ticket as TicketType } from '../../types';

const PAGE_SIZE = 10;

export function MyTicketsPage() {
  const { filters, update, clear, hasActiveFilters, paramsKey } = useListFilters();
  const { data, error, isLoading, refetch } = useQuery(
    () => listMyTickets({ ...filters, limit: PAGE_SIZE }),
    [paramsKey],
  );
  useRealtimeRefresh(() => void refetch({ silent: true }));

  const [ticketToDelete, setTicketToDelete] = useState<TicketType | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // If the last ticket on a page disappears (deleted here or elsewhere), step back a page.
  useEffect(() => {
    if (data && data.items.length === 0 && filters.page > 1) {
      update({ page: Math.max(1, Math.min(filters.page - 1, data.meta.totalPages)) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const confirmDelete = async () => {
    if (!ticketToDelete) return;
    setIsDeleting(true);
    try {
      await deleteTicket(ticketToDelete.id);
      toast.success('Ticket deleted successfully.');
      setTicketToDelete(null);
      await refetch({ silent: true });
    } catch (caught) {
      toast.error(getErrorMessage(caught));
      setTicketToDelete(null);
      void refetch({ silent: true }); // the ticket may have changed status in the meantime
    } finally {
      setIsDeleting(false);
    }
  };

  const showError = error !== null && data === null;
  const hasTickets = data !== null && data.items.length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Tickets"
        description="Every request you have submitted. You can edit or delete a ticket while it is still Open."
        actions={
          <Link to="/tickets/new" className={buttonClasses('primary')}>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create Ticket
          </Link>
        }
      />

      <TicketFilterBar filters={filters} onChange={update} onClear={clear} hasActiveFilters={hasActiveFilters} />

      {showError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isLoading && data === null ? (
        <TicketListSkeleton />
      ) : hasTickets && data ? (
        <div className="space-y-4" aria-busy={isLoading}>
          <TicketTable tickets={data.items} actions="user" showPreview onDelete={setTicketToDelete} />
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
        <EmptyState
          icon={<Ticket className="h-6 w-6" aria-hidden="true" />}
          title="You have not created any tickets"
          description="Create a ticket to get help from our team."
          action={
            <Link to="/tickets/new" className={buttonClasses('primary')}>
              Create Your First Ticket
            </Link>
          }
        />
      )}

      <ConfirmDialog
        open={ticketToDelete !== null}
        title="Delete this ticket?"
        description={ticketToDelete ? `“${ticketToDelete.title}” will be permanently deleted. This cannot be undone.` : ''}
        confirmLabel="Delete ticket"
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setTicketToDelete(null)}
      />
    </div>
  );
}
