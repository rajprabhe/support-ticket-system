export type Role = 'user' | 'admin';
export type TicketStatus = 'Open' | 'In Progress' | 'Resolved';
export type TicketPriority = 'Low' | 'Medium' | 'High';

export const TICKET_STATUSES: readonly TicketStatus[] = ['Open', 'In Progress', 'Resolved'];
export const TICKET_PRIORITIES: readonly TicketPriority[] = ['Low', 'Medium', 'High'];

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface TicketCreator {
  id: string;
  name: string;
  email: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: string;
  /** Present for admins (and for owners on single-ticket reads) */
  creator?: TicketCreator;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface ApiSuccess<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiErrorBody {
  success: false;
  message: string;
  code?: string;
  errors?: { field: string; message: string }[];
}

export interface AuthPayload {
  user: User;
  accessToken: string;
}

export interface DashboardStats {
  scope: 'user' | 'admin';
  stats: { total: number; open: number; inProgress: number; resolved: number };
  priorityDistribution: Record<TicketPriority, number>;
  recentTickets: Ticket[];
  recentActivity: Ticket[];
}

export type SortField = 'createdAt' | 'updatedAt';
export type SortOrder = 'asc' | 'desc';

export interface TicketListParams {
  search?: string;
  status?: TicketStatus | '';
  priority?: TicketPriority | '';
  sortBy?: SortField;
  order?: SortOrder;
  page?: number;
  limit?: number;
}
