import { FilterQuery, Types } from 'mongoose';
import { ITicket, TICKET_PRIORITIES, TICKET_STATUSES, Ticket, TicketPriority, TicketStatus } from '../models/Ticket';
import { TicketDto, TicketLike, toTicketDto } from '../utils/mappers';

export interface DashboardStats {
  scope: 'user' | 'admin';
  stats: { total: number; open: number; inProgress: number; resolved: number };
  priorityDistribution: Record<TicketPriority, number>;
  recentTickets: TicketDto[];
  /** Admin only: most recently updated tickets */
  recentActivity: TicketDto[];
}

interface Bucket<T> {
  _id: T;
  count: number;
}

export async function getDashboardStats(viewer: { id: string; role: 'user' | 'admin' }): Promise<DashboardStats> {
  const isAdmin = viewer.role === 'admin';
  // aggregate() does not cast strings to ObjectId, so build it explicitly
  const scope: FilterQuery<ITicket> = isAdmin ? {} : { createdBy: new Types.ObjectId(viewer.id) };

  const recentQuery = Ticket.find(scope).sort({ createdAt: -1, _id: -1 }).limit(5);
  const activityQuery = Ticket.find(scope).sort({ updatedAt: -1, _id: -1 }).limit(6);
  if (isAdmin) {
    recentQuery.populate('createdBy', 'name email');
    activityQuery.populate('createdBy', 'name email');
  }

  const [statusBuckets, priorityBuckets, recent, activity] = await Promise.all([
    Ticket.aggregate<Bucket<TicketStatus>>([{ $match: scope }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Ticket.aggregate<Bucket<TicketPriority>>([{ $match: scope }, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
    recentQuery.lean(),
    isAdmin ? activityQuery.lean() : Promise.resolve([]),
  ]);

  const byStatus = Object.fromEntries(TICKET_STATUSES.map((s) => [s, 0])) as Record<TicketStatus, number>;
  for (const bucket of statusBuckets) byStatus[bucket._id] = bucket.count;

  const byPriority = Object.fromEntries(TICKET_PRIORITIES.map((p) => [p, 0])) as Record<TicketPriority, number>;
  for (const bucket of priorityBuckets) byPriority[bucket._id] = bucket.count;

  return {
    scope: isAdmin ? 'admin' : 'user',
    stats: {
      total: byStatus.Open + byStatus['In Progress'] + byStatus.Resolved,
      open: byStatus.Open,
      inProgress: byStatus['In Progress'],
      resolved: byStatus.Resolved,
    },
    priorityDistribution: byPriority,
    recentTickets: (recent as unknown as TicketLike[]).map(toTicketDto),
    recentActivity: (activity as unknown as TicketLike[]).map(toTicketDto),
  };
}
