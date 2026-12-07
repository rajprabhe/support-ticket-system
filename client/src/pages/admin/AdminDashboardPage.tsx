import { CheckCircle2, Clock, Inbox, ListChecks, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getDashboardStats } from '../../api/dashboard.api';
import { DistributionChart } from '../../components/common/DistributionChart';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { TicketTable } from '../../components/tickets/TicketTable';
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge';
import { buttonClasses } from '../../components/ui/Button';
import { Card, CardHeader } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Skeleton, TicketListSkeleton } from '../../components/ui/Skeleton';
import { useQuery } from '../../hooks/useQuery';
import { useRealtimeRefresh } from '../../hooks/useRealtime';
import { formatDateTime, truncate } from '../../utils/format';

export function AdminDashboardPage() {
  const { data, error, isLoading, refetch } = useQuery(getDashboardStats, []);
  useRealtimeRefresh(() => void refetch({ silent: true }));

  const loading = isLoading && !data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        description="A live overview of every support ticket across the workspace."
        actions={
          <Link to="/admin/tickets" className={buttonClasses('primary')}>
            <ListChecks className="h-4 w-4" aria-hidden="true" />
            View All Tickets
          </Link>
        }
      />

      {error !== null && data === null ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          <section aria-label="Ticket statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Tickets" value={data?.stats.total} isLoading={loading} icon={<Ticket className="h-5 w-5" />} tone="indigo" />
            <StatCard label="Open Tickets" value={data?.stats.open} isLoading={loading} icon={<Inbox className="h-5 w-5" />} tone="sky" />
            <StatCard label="In Progress Tickets" value={data?.stats.inProgress} isLoading={loading} icon={<Clock className="h-5 w-5" />} tone="amber" />
            <StatCard label="Resolved Tickets" value={data?.stats.resolved} isLoading={loading} icon={<CheckCircle2 className="h-5 w-5" />} tone="emerald" />
          </section>

          <section aria-label="Distribution" className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Status distribution" />
              <div className="p-5">
                {loading || !data ? (
                  <Skeleton className="h-24 w-full" />
                ) : (
                  <DistributionChart
                    items={[
                      { label: 'Open', value: data.stats.open, barClassName: 'bg-sky-500' },
                      { label: 'In Progress', value: data.stats.inProgress, barClassName: 'bg-amber-500' },
                      { label: 'Resolved', value: data.stats.resolved, barClassName: 'bg-emerald-500' },
                    ]}
                  />
                )}
              </div>
            </Card>
            <Card>
              <CardHeader title="Priority distribution" />
              <div className="p-5">
                {loading || !data ? (
                  <Skeleton className="h-24 w-full" />
                ) : (
                  <DistributionChart
                    items={[
                      { label: 'High', value: data.priorityDistribution.High, barClassName: 'bg-red-500' },
                      { label: 'Medium', value: data.priorityDistribution.Medium, barClassName: 'bg-orange-400' },
                      { label: 'Low', value: data.priorityDistribution.Low, barClassName: 'bg-navy-300' },
                    ]}
                  />
                )}
              </div>
            </Card>
          </section>

          <section aria-label="Recent tickets" className="space-y-3">
            <h2 className="text-base font-semibold text-navy-900">Recent tickets</h2>
            {loading ? (
              <TicketListSkeleton rows={4} />
            ) : data && data.recentTickets.length > 0 ? (
              <TicketTable tickets={data.recentTickets} actions="view" showCreator />
            ) : (
              <EmptyState icon={<Ticket className="h-6 w-6" aria-hidden="true" />} title="No tickets yet" description="Tickets created by users will show up here in real time." />
            )}
          </section>

          <section aria-label="Recent activity">
            <Card>
              <CardHeader title="Recent activity" description="The most recently updated tickets." />
              {loading ? (
                <div className="space-y-3 p-5">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : data && data.recentActivity.length > 0 ? (
                <ul className="divide-y divide-navy-100">
                  {data.recentActivity.map((ticket) => (
                    <li key={ticket.id} className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <Link to={`/admin/tickets/${ticket.id}`} className="font-medium text-navy-900 hover:text-indigo-700 hover:underline">
                          {truncate(ticket.title, 70)}
                        </Link>
                        <p className="text-xs text-navy-500">
                          {ticket.creator?.name ?? 'Unknown user'} · updated {formatDateTime(ticket.updatedAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <PriorityBadge priority={ticket.priority} />
                        <StatusBadge status={ticket.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-6 text-sm text-navy-500">No activity yet.</p>
              )}
            </Card>
          </section>
        </>
      )}
    </div>
  );
}
