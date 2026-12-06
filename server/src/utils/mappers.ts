import { Types } from 'mongoose';
import { TicketPriority, TicketStatus } from '../models/Ticket';
import { UserRole } from '../models/User';

export interface UserLike {
  _id: Types.ObjectId;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
}

export interface UserDto {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export function toUserDto(user: UserLike): UserDto {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}

export interface PopulatedCreator {
  _id: Types.ObjectId;
  name: string;
  email: string;
}

export interface TicketLike {
  _id: Types.ObjectId;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: Types.ObjectId | PopulatedCreator;
  createdAt: Date;
  updatedAt: Date;
}

export interface TicketDto {
  id: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: string;
  creator?: { id: string; name: string; email: string };
  createdAt: string;
  updatedAt: string;
}

/** Minimal payload for Socket.IO: no description, no creator email. */
export interface TicketEventDto {
  id: string;
  title: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

function isPopulated(value: TicketLike['createdBy']): value is PopulatedCreator {
  return typeof value === 'object' && value !== null && 'email' in value && 'name' in value;
}

export function getCreatorId(ticket: TicketLike): string {
  return isPopulated(ticket.createdBy) ? String(ticket.createdBy._id) : String(ticket.createdBy);
}

export function toTicketDto(ticket: TicketLike): TicketDto {
  const creator = isPopulated(ticket.createdBy)
    ? { id: String(ticket.createdBy._id), name: ticket.createdBy.name, email: ticket.createdBy.email }
    : undefined;
  return {
    id: String(ticket._id),
    title: ticket.title,
    description: ticket.description,
    priority: ticket.priority,
    status: ticket.status,
    createdBy: getCreatorId(ticket),
    ...(creator ? { creator } : {}),
    createdAt: new Date(ticket.createdAt).toISOString(),
    updatedAt: new Date(ticket.updatedAt).toISOString(),
  };
}

export function toTicketEventDto(ticket: TicketLike): TicketEventDto {
  return {
    id: String(ticket._id),
    title: ticket.title,
    status: ticket.status,
    priority: ticket.priority,
    createdBy: getCreatorId(ticket),
    createdAt: new Date(ticket.createdAt).toISOString(),
    updatedAt: new Date(ticket.updatedAt).toISOString(),
  };
}
