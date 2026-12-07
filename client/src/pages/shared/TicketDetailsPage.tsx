import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { updateTicketStatus } from '../../api/admin.api';
import { getErrorMessage, isNotFoundError } from '../../api/errors';
import { deleteTicket, getTicket } from '../../api/tickets.api';
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge';
import { Button, buttonClasses } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ErrorState } from '../../components/ui/ErrorState';
import { Select } from '../../components/ui/Select';
import { Skeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../hooks/useAuth';
import { useQuery } from '../../hooks/useQuery';
import { useSocketEvents } from '../../hooks/useRealtime';
import { TICKET_STATUSES, TicketStatus } from '../../types';
import { formatDateTime, shortTicketId } from '../../utils/format';

interface LocationState {
  from?: string;
}

function DetailItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-navy-500">{label}</dt>
      <dd className="mt-1 text-sm text-navy-900">{children}</dd>
    </div>
  );
}

/** Used for both /tickets/:id (owner) and /admin/tickets/:id (administrator). */
export function TicketDetailsPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user?.role === 'admin';

  const defaultBack = isAdmin ? '/admin/tickets' : '/tickets';
  const backTo = (location.state as LocationState | null)?.from ?? defaultBack;

  const { data: ticket, error, isLoading, refetch, setData } = useQuery(() => getTicket(id), [id]);
  const [wasDeleted, setWasDeleted] = useState(false);

  const [draftStatus, setDraftStatus] = useState<TicketStatus>('Open');
  const [isSavingStatus, setIsSavingStatus] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Keep the selector in step with the stored status
  useEffect(() => {
    if (ticket) setDraftStatus(ticket.status);
  }, [ticket]);

  // Realtime: react only to events about THIS ticket (or to a reconnect)
  useSocketEvents((event) => {
    if (event.name === 'socket:reconnected') {
      void refetch({ silent: true });
      return;
    }
    if (event.payload.ticket.id !== id) return;
    if (event.name === 'ticket:deleted') {
      if (!isDeleting) setWasDeleted(true);
      return;
    }
    void refetch({ silent: true });
  });

  const backLink = (
    <Link to={backTo} className={buttonClasses('secondary')}>
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {isAdmin ? 'Back to All Tickets' : 'Back to My Tickets'}
    </Link>
  );

  const saveStatus = async () => {
    if (!ticket || draftStatus === ticket.status) return;
    setIsSavingStatus(true);
    try {
      const updated = await updateTicketStatus(ticket.id, draftStatus);
      setData(updated);
      toast.success('Ticket status updated successfully.');
    } catch (caught) {
      toast.error(getErrorMessage(caught));
    } finally {
      setIsSavingStatus(false);
    }
  };

  const confirmDelete = async () => {
    if (!ticket) return;
    setIsDeleting(true);
    try {
      await deleteTicket(ticket.id);
      toast.success('Ticket deleted successfully.');
      navigate('/tickets', { replace: true });
    } catch (caught) {
      toast.error(getErrorMessage(caught));
      setConfirmDeleteOpen(false);
      setIsDeleting(false);
      void refetch({ silent: true });
    }
  };

  if (wasDeleted) {
    return <ErrorState title="Ticket deleted" message="This ticket has been deleted." action={backLink} />;
  }

  if (isLoading && !ticket) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading ticket">
        <Skeleton className="h-9 w-24" />
        <Card className="space-y-5 p-6">
          <Skeleton className="h-7 w-2/3" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-6 w-20" />
          </div>
          <Skeleton className="h-32 w-full" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        </Card>
      </div>
    );
  }

  if (error && (!ticket || isNotFoundError(error))) {
    return isNotFoundError(error) ? (
      <ErrorState
        title="Ticket not found"
        message="This ticket does not exist, was deleted, or you do not have access to it."
        action={backLink}
      />
    ) : (
      <ErrorState error={error} onRetry={() => void refetch()} action={backLink} />
    );
  }

  if (!ticket) return null;

  const isOpen = ticket.status === 'Open';

  return (
    <div className="space-y-6">
      <div>{backLink}</div>

      <Card>
        <div className="flex flex-col gap-4 border-b border-navy-100 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
          <div className="min-w-0">
            <p className="font-mono text-xs text-navy-500">{shortTicketId(ticket.id)}</p>
            <h1 className="mt-1 break-words text-2xl font-semibold tracking-tight text-navy-900">{ticket.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
          </div>
          {!isAdmin && isOpen && (
            <div className="flex shrink-0 gap-2">
              <Link to={`/tickets/${ticket.id}/edit`} className={buttonClasses('secondary')}>
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit
              </Link>
              <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />} onClick={() => setConfirmDeleteOpen(true)}>
                Delete
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <section aria-labelledby="description-heading">
            <h2 id="description-heading" className="text-sm font-semibold text-navy-900">
              Description
            </h2>
            <p className="mt-2 max-w-3xl whitespace-pre-wrap break-words text-sm leading-relaxed text-navy-700">{ticket.description}</p>
          </section>

          <dl className="grid gap-5 border-t border-navy-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            <DetailItem label="Ticket ID">
              <span className="break-all font-mono text-xs">{ticket.id}</span>
            </DetailItem>
            <DetailItem label="Created by">
              {isAdmin ? (
                <>
                  <span className="block font-medium">{ticket.creator?.name ?? 'Unknown user'}</span>
                  <span className="block break-all text-xs text-navy-500">{ticket.creator?.email ?? '—'}</span>
                </>
              ) : (
                'You'
              )}
            </DetailItem>
            <DetailItem label="Created">{formatDateTime(ticket.createdAt)}</DetailItem>
            <DetailItem label="Last updated">{formatDateTime(ticket.updatedAt)}</DetailItem>
          </dl>

          {isAdmin && (
            <section aria-labelledby="status-heading" className="rounded-lg border border-navy-100 bg-navy-50 p-4">
              <h2 id="status-heading" className="text-sm font-semibold text-navy-900">
                Update status
              </h2>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
                <Select
                  label="Status"
                  hideLabel
                  value={draftStatus}
                  onChange={(event) => setDraftStatus(event.target.value as TicketStatus)}
                  disabled={isSavingStatus}
                  containerClassName="sm:w-56"
                >
                  {TICKET_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </Select>
                <Button onClick={() => void saveStatus()} isLoading={isSavingStatus} disabled={draftStatus === ticket.status}>
                  Update status
                </Button>
              </div>
            </section>
          )}

          {!isAdmin && !isOpen && (
            <p className="rounded-lg bg-navy-50 px-4 py-3 text-sm text-navy-600">
              This ticket is {ticket.status.toLowerCase()}, so it can no longer be edited or deleted.
            </p>
          )}
        </div>
      </Card>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete this ticket?"
        description={`“${ticket.title}” will be permanently deleted. This cannot be undone.`}
        confirmLabel="Delete ticket"
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
