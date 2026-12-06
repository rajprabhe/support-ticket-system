import { matchedData } from 'express-validator';
import { getAuthUser } from '../middleware/auth';
import { TicketPriority } from '../models/Ticket';
import { Types } from 'mongoose';
import { emitNotification, emitTicketDeleted, emitTicketEvent, ADMIN_ROOM } from '../sockets';
import {
  createTicket,
  deleteOwnOpenTicket,
  getTicketForViewer,
  listTickets,
  updateOwnOpenTicket,
} from '../services/ticket.service';
import { asyncHandler } from '../utils/asyncHandler';
import { parseListQuery } from '../utils/listQuery';
import { toTicketDto } from '../utils/mappers';
import { sendSuccess } from '../utils/response';

export const createTicketHandler = asyncHandler(async (req, res) => {
  const user = getAuthUser(req);
  const body = matchedData<{ title: string; description: string; priority: TicketPriority }>(req, {
    locations: ['body'],
  });
  const ticket = await createTicket(user.id, body);

  // Broadcast only after the document is persisted
  emitTicketEvent('ticket:created', ticket);
  emitNotification(ADMIN_ROOM, 'ticket_created', `New ticket: ${ticket.title}`, String(ticket._id));

  sendSuccess(res, 201, { ticket: toTicketDto(ticket) }, 'Ticket created successfully.');
});

export const listMyTickets = asyncHandler(async (req, res) => {
  const user = getAuthUser(req);
  const query = parseListQuery(req.query as Record<string, unknown>);
  const result = await listTickets({ createdBy: new Types.ObjectId(user.id) }, query, { populateCreator: false });
  sendSuccess(res, 200, result);
});

export const getTicketHandler = asyncHandler(async (req, res) => {
  const user = getAuthUser(req);
  const ticket = await getTicketForViewer(String(req.params.id), user);
  sendSuccess(res, 200, { ticket: toTicketDto(ticket) });
});

export const updateTicketHandler = asyncHandler(async (req, res) => {
  const user = getAuthUser(req);
  const changes = matchedData<Partial<{ title: string; description: string; priority: TicketPriority }>>(req, {
    locations: ['body'],
  });
  const ticket = await updateOwnOpenTicket(String(req.params.id), user.id, changes);

  emitTicketEvent('ticket:updated', ticket);

  sendSuccess(res, 200, { ticket: toTicketDto(ticket) }, 'Ticket updated successfully.');
});

export const deleteTicketHandler = asyncHandler(async (req, res) => {
  const user = getAuthUser(req);
  const ticket = await deleteOwnOpenTicket(String(req.params.id), user.id);

  emitTicketDeleted(ticket);

  sendSuccess(res, 200, { id: String(ticket._id) }, 'Ticket deleted successfully.');
});
