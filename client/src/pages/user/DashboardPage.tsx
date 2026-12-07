import { CheckCircle2, Clock, Inbox, PlusCircle, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getDashboardStats } from '../../api/dashboard.api';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { TicketTable } from '../../components/tickets/TicketTable';
import { Button, buttonClasses } from '../../components/ui/Button';
import { Card, CardHeader } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { TicketListSkeleton } from '../../components/ui/Skeleton';
import { useAuth } from '../../hooks/useAuth';
import { useQuery } from '../../hooks/useQuery';
import { useRealtimeRefresh } from '../../hooks/useRealtime';

export function DashboardPage() {
  const { user } = useAuth();
  const { data, error, isLoading, refetch } = useQuery(getDashboardStats, []);
  useRealtimeRefresh(() => void refetch({ silent: true }));

  const firstName = user?.name.split(' ')[0] ?? '';
  const createButton = (
    <Link to="/tickets/new" className={buttonClasses('primary')}>
      <PlusCircle className="h-4 w-4" aria-hidden="true" />
      Create Ticket
    </Link>
  );

  const showError = error !== null && data === null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Hello, ${firstName}`}
        description="Here is where your support requests stand right now."
        actions={createButton}
      />

      {showError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          <section aria-label="Ticket statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Tickets" value={data?.stats.total} isLoading={isLoading && !data} icon={<Ticket className="h-5 w-5" />} tone="indigo" />
            <StatCard label="Open" value={data?.stats.open} isLoading={isLoading && !data} icon={<Inbox className="h-5 w-5" />} tone="sky" />
            <StatCard label="In Progress" value={data?.stats.inProgress} isLoading={isLoading && !data} icon={<Clock className="h-5 w-5" />} tone="amber" />
            <StatCard label="Resolved" value={data?.stats.resolved} isLoading={isLoading && !data} icon={<CheckCircle2 className="h-5 w-5" />} tone="emerald" />
          </section>

          <section aria-label="Recent tickets" className="space-y-3">
            <Card className="border-0 bg-transparent shadow-none">
              <CardHeader
                title="Recent tickets"
                action={
                  <Link to="/tickets" className={buttonClasses('ghost', 'sm')}>
                    View all
                  </Link>
                }
              />
            </Card>
            {isLoading && !data ? (
              <TicketListSkeleton rows={4} />
            ) : data && data.recentTickets.length > 0 ? (
              <TicketTable tickets={data.recentTickets} actions="view" />
            ) : (
              <EmptyState
                icon={<Ticket className="h-6 w-6" aria-hidden="true" />}
                title="No tickets yet"
                description="When you run into a problem, create a ticket and we will pick it up from there."
                action={
                  <Link to="/tickets/new" className={buttonClasses('primary')}>
                    Create Your First Ticket
                  </Link>
                }
              />
            )}
          </section>
        </>
      )}
      {/* Keeps a stable, keyboard-reachable retry for silent refresh failures */}
      {error !== null && data !== null && (
        <Button variant="secondary" size="sm" onClick={() => void refetch()}>
          Refresh failed – try again
        </Button>
      )}
    </div>
  );
}
