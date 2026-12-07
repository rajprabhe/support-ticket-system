import type { ApiSuccess, Paginated, Ticket, TicketListParams, TicketStatus } from '../types';
import { api } from './client';
import { cleanParams } from './tickets.api';

export async function listAllTickets(params: TicketListParams): Promise<Paginated<Ticket>> {
  const { data } = await api.get<ApiSuccess<Paginated<Ticket>>>('/admin/tickets', { params: cleanParams(params) });
  return data.data;
}

export async function updateTicketStatus(id: string, status: TicketStatus): Promise<Ticket> {
  const { data } = await api.patch<ApiSuccess<{ ticket: Ticket }>>(`/admin/tickets/${id}/status`, { status });
  return data.data.ticket;
}
