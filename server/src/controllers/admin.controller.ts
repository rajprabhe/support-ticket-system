import { matchedData } from 'express-validator';
import { TicketStatus } from '../models/Ticket';
import { changeTicketStatus, listTickets } from '../services/ticket.service';
import { emitNotification, emitTicketEvent, userRoom } from '../sockets';
import { asyncHandler } from '../utils/asyncHandler';
import { parseListQuery } from '../utils/listQuery';
import { getCreatorId, toTicketDto } from '../utils/mappers';
import { sendSuccess } from '../utils/response';
import { getAuthUser } from '../middleware/auth';

export const listAllTickets = asyncHandler(async (req, res) => {
  const query = parseListQuery(req.query as Record<string, unknown>);
  const result = await listTickets({}, query, { populateCreator: true });
  sendSuccess(res, 200, result);
});

export const updateTicketStatus = asyncHandler(async (req, res) => {
  const admin = getAuthUser(req);
  const { status } = matchedData<{ status: TicketStatus }>(req, { locations: ['body'] });
  const { ticket, previousStatus, changed } = await changeTicketStatus(String(req.params.id), status);

  if (!changed) {
    sendSuccess(res, 200, { ticket: toTicketDto(ticket) }, `Ticket is already ${status}.`);
    return;
  }

  // The status is persisted at this point, so it is safe to notify clients.
  emitTicketEvent('ticket:statusChanged', ticket, { previousStatus });
  const ownerId = getCreatorId(ticket);
  if (ownerId !== admin.id) {
    emitNotification(
      userRoom(ownerId),
      'ticket_status_changed',
      `Your ticket "${ticket.title}" is now ${ticket.status}.`,
      String(ticket._id),
    );
  }

  sendSuccess(res, 200, { ticket: toTicketDto(ticket) }, 'Ticket status updated successfully.');
});
