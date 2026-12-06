import { randomUUID } from 'crypto';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { Server, Socket } from 'socket.io';
import { env } from '../config/env';
import { User, UserRole } from '../models/User';
import { verifyAccessToken } from '../services/token.service';
import { TicketLike, TicketEventDto, getCreatorId, toTicketEventDto } from '../utils/mappers';
import { TicketStatus } from '../models/Ticket';

let io: Server | undefined;

export const ADMIN_ROOM = 'admins';
export const userRoom = (userId: string) => `user:${userId}`;

interface SocketUser {
  id: string;
  role: UserRole;
}

function authError(code: string): Error {
  const error = new Error('unauthorized') as Error & { data?: { code: string } };
  error.data = { code };
  return error;
}

export function initSocket(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: { origin: env.clientOrigins, credentials: true },
  });

  // Every connection must present a valid access token. Rooms are assigned by the
  // server from the CURRENT database role, so a client can never join a room itself.
  io.use(async (socket, next) => {
    try {
      const token: unknown = socket.handshake.auth?.token;
      if (typeof token !== 'string' || !token) return next(authError('TOKEN_MISSING'));
      const { sub } = verifyAccessToken(token);
      const user = await User.findById(sub).select('role').lean();
      if (!user) return next(authError('TOKEN_INVALID'));
      socket.data.user = { id: String(user._id), role: user.role } satisfies SocketUser;
      next();
    } catch (error) {
      next(authError(error instanceof jwt.TokenExpiredError ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = socket.data.user as SocketUser;
    void socket.join(userRoom(user.id));
    if (user.role === 'admin') void socket.join(ADMIN_ROOM);
  });

  return io;
}

export function closeSocket(): Promise<void> {
  return new Promise((resolve) => {
    if (!io) return resolve();
    io.close(() => resolve());
  });
}

// ------------------------------------------------------------------ broadcasting
// These helpers must only be called AFTER the database operation has succeeded.

export interface TicketEventPayload {
  eventId: string;
  ticket: TicketEventDto;
  previousStatus?: TicketStatus;
}

function roomsFor(ownerId: string): string[] {
  return [ADMIN_ROOM, userRoom(ownerId)];
}

export function emitTicketEvent(
  name: 'ticket:created' | 'ticket:updated' | 'ticket:statusChanged',
  ticket: TicketLike,
  extra: { previousStatus?: TicketStatus } = {},
): void {
  if (!io) return;
  const payload: TicketEventPayload = { eventId: randomUUID(), ticket: toTicketEventDto(ticket), ...extra };
  io.to(roomsFor(getCreatorId(ticket))).emit(name, payload);
}

export function emitTicketDeleted(ticket: TicketLike): void {
  if (!io) return;
  const payload: TicketEventPayload = { eventId: randomUUID(), ticket: toTicketEventDto(ticket) };
  io.to(roomsFor(getCreatorId(ticket))).emit('ticket:deleted', payload);
}

export interface NotificationPayload {
  eventId: string;
  notification: {
    id: string;
    type: 'ticket_status_changed' | 'ticket_created';
    message: string;
    ticketId: string;
    createdAt: string;
  };
}

export function emitNotification(
  room: string,
  type: NotificationPayload['notification']['type'],
  message: string,
  ticketId: string,
): void {
  if (!io) return;
  const payload: NotificationPayload = {
    eventId: randomUUID(),
    notification: { id: randomUUID(), type, message, ticketId, createdAt: new Date().toISOString() },
  };
  io.to(room).emit('notification:new', payload);
}
