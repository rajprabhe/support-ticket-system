import type { ApiSuccess, Paginated, Ticket, TicketListParams, TicketPriority } from '../types';
import { api } from './client';

export interface TicketInput {
  title: string;
  description: string;
  priority: TicketPriority;
}

/** Drops empty values so they don't end up in the query string. */
export function cleanParams(params: TicketListParams): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') result[key] = value as string | number;
  }
  return result;
}

export async function listMyTickets(params: TicketListParams): Promise<Paginated<Ticket>> {
  const { data } = await api.get<ApiSuccess<Paginated<Ticket>>>('/tickets/my', { params: cleanParams(params) });
  return data.data;
}

export async function getTicket(id: string): Promise<Ticket> {
  const { data } = await api.get<ApiSuccess<{ ticket: Ticket }>>(`/tickets/${id}`);
  return data.data.ticket;
}

export async function createTicket(input: TicketInput): Promise<Ticket> {
  const { data } = await api.post<ApiSuccess<{ ticket: Ticket }>>('/tickets', input);
  return data.data.ticket;
}

export async function updateTicket(id: string, input: TicketInput): Promise<Ticket> {
  const { data } = await api.patch<ApiSuccess<{ ticket: Ticket }>>(`/tickets/${id}`, input);
  return data.data.ticket;
}

export async function deleteTicket(id: string): Promise<void> {
  await api.delete(`/tickets/${id}`);
}
