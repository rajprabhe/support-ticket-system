import { FilterQuery } from 'mongoose';
import { ITicket, TICKET_PRIORITIES, TICKET_STATUSES, TicketPriority, TicketStatus } from '../models/Ticket';
import { escapeRegex } from './escapeRegex';

export interface ListQuery {
  search?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  sortBy: 'createdAt' | 'updatedAt';
  order: 'asc' | 'desc';
  page: number;
  limit: number;
}

const DEFAULT_LIMIT = 10;

function asString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function asPositiveInt(value: unknown, fallback: number, max: number): number {
  const parsed = Number.parseInt(asString(value) ?? '', 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

/**
 * Converts raw (already validated) query-string input into a typed query using allowlists.
 * Anything that is not a plain string is ignored, so operators like ?status[$ne]=x never reach MongoDB.
 */
export function parseListQuery(raw: Record<string, unknown>): ListQuery {
  const status = asString(raw.status);
  const priority = asString(raw.priority);
  const sortBy = asString(raw.sortBy);
  const order = asString(raw.order);
  const search = asString(raw.search)?.trim();

  return {
    search: search ? search.slice(0, 100) : undefined,
    status: (TICKET_STATUSES as readonly string[]).includes(status ?? '') ? (status as TicketStatus) : undefined,
    priority: (TICKET_PRIORITIES as readonly string[]).includes(priority ?? '') ? (priority as TicketPriority) : undefined,
    sortBy: sortBy === 'updatedAt' ? 'updatedAt' : 'createdAt',
    order: order === 'asc' ? 'asc' : 'desc',
    page: asPositiveInt(raw.page, 1, 100000),
    limit: asPositiveInt(raw.limit, DEFAULT_LIMIT, 50),
  };
}

function fuzzyRegex(term: string): string {
  const escapedCharacters = [...term].map(escapeRegex);
  const patterns = new Set([escapeRegex(term)]);

  // Keep short terms literal to avoid matching unrelated tickets.
  if (escapedCharacters.length < 3) return [...patterns][0];

  for (let index = 0; index < escapedCharacters.length; index += 1) {
    const before = escapedCharacters.slice(0, index).join('');
    const after = escapedCharacters.slice(index + 1).join('');

    // One missing character or one substituted character.
    patterns.add(`${before}${after}`);
    patterns.add(`${before}.${after}`);

    // One extra character in the ticket text.
    patterns.add(`${escapedCharacters.slice(0, index).join('')}.${escapedCharacters.slice(index).join('')}`);

    // Adjacent transposition.
    if (index + 1 < escapedCharacters.length) {
      const swapped = [...escapedCharacters];
      [swapped[index], swapped[index + 1]] = [swapped[index + 1], swapped[index]];
      patterns.add(swapped.join(''));
    }
  }

  return `(?:${[...patterns].join('|')})`;
}

export function buildTicketFilter(base: FilterQuery<ITicket>, q: ListQuery): FilterQuery<ITicket> {
  const filter: FilterQuery<ITicket> = { ...base };
  if (q.status) filter.status = q.status;
  if (q.priority) filter.priority = q.priority;
  if (q.search) {
    const terms = q.search.split(/\s+/).filter(Boolean);
    filter.$and = [
      ...(filter.$and ?? []),
      ...terms.map((term) => ({
        $or: [
          { title: { $regex: fuzzyRegex(term), $options: 'i' } },
          { description: { $regex: fuzzyRegex(term), $options: 'i' } },
        ],
      })),
    ];
  }
  return filter;
}
