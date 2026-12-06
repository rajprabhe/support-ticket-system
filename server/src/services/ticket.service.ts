import { FilterQuery, Types } from 'mongoose';
import { ITicket, Ticket, TicketPriority, TicketStatus } from '../models/Ticket';
import { AppError } from '../utils/AppError';
import { ListQuery, buildTicketFilter } from '../utils/listQuery';
import { TicketDto, TicketLike, toTicketDto } from '../utils/mappers';

const CREATOR_FIELDS = 'name email';

export interface PaginatedTickets {
  items: TicketDto[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export async function listTickets(
  base: FilterQuery<ITicket>,
  q: ListQuery,
  options: { populateCreator: boolean },
): Promise<PaginatedTickets> {
  const filter = buildTicketFilter(base, q);
  const direction = q.order === 'asc' ? 1 : -1;
  const sort: Record<string, 1 | -1> = { [q.sortBy]: direction, _id: direction };

  const query = Ticket.find(filter)
    .sort(sort)
    .skip((q.page - 1) * q.limit)
    .limit(q.limit);
  if (options.populateCreator) query.populate('createdBy', CREATOR_FIELDS);

  const [docs, total] = await Promise.all([query.lean(), Ticket.countDocuments(filter)]);
  const items = (docs as unknown as TicketLike[]).map(toTicketDto);

  return {
    items,
    meta: { page: q.page, limit: q.limit, total, totalPages: Math.max(1, Math.ceil(total / q.limit)) },
  };
}

export async function createTicket(
  userId: string,
  input: { title: string; description: string; priority: TicketPriority },
): Promise<TicketLike> {
  const ticket = await Ticket.create({
    title: input.title,
    description: input.description,
    priority: input.priority,
    status: 'Open', // always Open on creation; never taken from the client
    createdBy: new Types.ObjectId(userId),
  });
  await ticket.populate('createdBy', CREATOR_FIELDS);
  return ticket as unknown as TicketLike;
}

/** Owners may read their own tickets, admins any ticket. Anyone else gets a 404 (existence is not revealed). */
export async function getTicketForViewer(
  ticketId: string,
  viewer: { id: string; role: 'user' | 'admin' },
): Promise<TicketLike> {
  const filter: FilterQuery<ITicket> =
    viewer.role === 'admin' ? { _id: ticketId } : { _id: ticketId, createdBy: new Types.ObjectId(viewer.id) };
  const ticket = await Ticket.findOne(filter).populate('createdBy', CREATOR_FIELDS).lean();
  if (!ticket) throw AppError.notFound('Ticket not found.', 'TICKET_NOT_FOUND');
  return ticket as unknown as TicketLike;
}

/** Ownership AND Open status are enforced inside the atomic database filter. */
export async function updateOwnOpenTicket(
  ticketId: string,
  userId: string,
  changes: Partial<{ title: string; description: string; priority: TicketPriority }>,
): Promise<TicketLike> {
  const owner = new Types.ObjectId(userId);
  const update: Partial<{ title: string; description: string; priority: TicketPriority }> = {};
  if (changes.title !== undefined) update.title = changes.title;
  if (changes.description !== undefined) update.description = changes.description;
  if (changes.priority !== undefined) update.priority = changes.priority;

  const updated = await Ticket.findOneAndUpdate(
    { _id: ticketId, createdBy: owner, status: 'Open' },
    { $set: update },
    { new: true, runValidators: true },
  ).populate('createdBy', CREATOR_FIELDS);

  if (updated) return updated as unknown as TicketLike;

  const stillExists = await Ticket.exists({ _id: ticketId, createdBy: owner });
  if (!stillExists) throw AppError.notFound('Ticket not found.', 'TICKET_NOT_FOUND');
  throw AppError.conflict('Only tickets with Open status can be edited.', 'TICKET_NOT_OPEN');
}

export async function deleteOwnOpenTicket(ticketId: string, userId: string): Promise<TicketLike> {
  const owner = new Types.ObjectId(userId);
  const deleted = await Ticket.findOneAndDelete({ _id: ticketId, createdBy: owner, status: 'Open' });
  if (deleted) return deleted as unknown as TicketLike;

  const stillExists = await Ticket.exists({ _id: ticketId, createdBy: owner });
  if (!stillExists) throw AppError.notFound('Ticket not found.', 'TICKET_NOT_FOUND');
  throw AppError.conflict('Only tickets with Open status can be deleted.', 'TICKET_NOT_OPEN');
}

export async function changeTicketStatus(
  ticketId: string,
  status: TicketStatus,
): Promise<{ ticket: TicketLike; previousStatus: TicketStatus; changed: boolean }> {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw AppError.notFound('Ticket not found.', 'TICKET_NOT_FOUND');

  const previousStatus = ticket.status;
  if (previousStatus !== status) {
    ticket.status = status;
    await ticket.save(); // persists and bumps updatedAt
  }
  await ticket.populate('createdBy', CREATOR_FIELDS);
  return { ticket: ticket as unknown as TicketLike, previousStatus, changed: previousStatus !== status };
}
