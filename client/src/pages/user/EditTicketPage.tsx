import { ArrowLeft, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { isNotFoundError } from '../../api/errors';
import { getTicket, updateTicket } from '../../api/tickets.api';
import { PageHeader } from '../../components/common/PageHeader';
import { TicketForm } from '../../components/tickets/TicketForm';
import { Alert } from '../../components/ui/Alert';
import { buttonClasses } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { Skeleton } from '../../components/ui/Skeleton';
import { useQuery } from '../../hooks/useQuery';
import { useRealtimeRefresh } from '../../hooks/useRealtime';
import { StatusBadge } from '../../components/ui/Badge';

export function EditTicketPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: ticket, error, isLoading, refetch } = useQuery(() => getTicket(id), [id]);
  // If an admin changes the status (or the ticket is deleted) while editing, reflect it immediately
  useRealtimeRefresh(() => void refetch({ silent: true }));

  const backToList = (
    <Link to="/tickets" className={buttonClasses('secondary')}>
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Back to My Tickets
    </Link>
  );

  if (isLoading && !ticket) {
    return (
      <div className="mx-auto max-w-2xl space-y-6" role="status" aria-label="Loading ticket">
        <Skeleton className="h-8 w-48" />
        <Card className="space-y-4 p-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-10 w-full" />
        </Card>
      </div>
    );
  }

  if (error && (!ticket || isNotFoundError(error))) {
    return isNotFoundError(error) ? (
      <ErrorState
        title="Ticket not found"
        message="This ticket does not exist, was deleted, or you do not have access to it."
        action={backToList}
      />
    ) : (
      <ErrorState error={error} onRetry={() => void refetch()} />
    );
  }

  if (!ticket) return null;

  if (ticket.status !== 'Open') {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <PageHeader title="Edit Ticket" />
        <Card className="space-y-4 p-6">
          <Alert tone="info">
            <span className="flex items-center gap-2">
              <Lock className="h-4 w-4" aria-hidden="true" />
              This ticket is <StatusBadge status={ticket.status} /> and can no longer be edited.
            </span>
          </Alert>
          <div>
            <h2 className="text-base font-semibold text-navy-900">{ticket.title}</h2>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-navy-700">{ticket.description}</p>
          </div>
          <div className="flex gap-2">
            <Link to={`/tickets/${ticket.id}`} className={buttonClasses('primary')}>
              View ticket
            </Link>
            {backToList}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Edit Ticket" description="Update the details while your ticket is still Open." />
      <Card className="p-5 sm:p-6">
        <TicketForm
          defaultValues={{ title: ticket.title, description: ticket.description, priority: ticket.priority }}
          submitLabel="Save changes"
          cancelTo={`/tickets/${ticket.id}`}
          onSubmit={async (values) => {
            await updateTicket(ticket.id, values);
            toast.success('Ticket updated successfully.');
            navigate(`/tickets/${ticket.id}`);
          }}
        />
      </Card>
    </div>
  );
}
