import { Eye, Pencil, RefreshCw, Trash2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import type { Ticket } from '../../types';
import { formatDate, formatDateTime, shortTicketId, truncate } from '../../utils/format';
import { PriorityBadge, StatusBadge } from '../ui/Badge';
import { Button, buttonClasses } from '../ui/Button';

export type TicketActions = 'view' | 'user' | 'admin';

interface TicketTableProps {
  tickets: Ticket[];
  /** view: only "View". user: View/Edit/Delete (Edit & Delete only while Open). admin: View + Change status. */
  actions: TicketActions;
  showCreator?: boolean;
  showPreview?: boolean;
  onDelete?: (ticket: Ticket) => void;
  onChangeStatus?: (ticket: Ticket) => void;
}

function detailsPath(ticket: Ticket, actions: TicketActions, showCreator: boolean): string {
  return actions === 'admin' || showCreator ? `/admin/tickets/${ticket.id}` : `/tickets/${ticket.id}`;
}

export function TicketTable({ tickets, actions, showCreator = false, showPreview = false, onDelete, onChangeStatus }: TicketTableProps) {
  const location = useLocation();
  // Lets the details page return to the exact list view (filters, page) the user came from
  const linkState = { from: `${location.pathname}${location.search}` };

  const canManage = (ticket: Ticket) => actions === 'user' && ticket.status === 'Open';

  const renderActions = (ticket: Ticket, labelled: boolean) => (
    <div className="flex flex-wrap items-center gap-1.5">
      <Link
        to={detailsPath(ticket, actions, showCreator)}
        state={linkState}
        className={buttonClasses('secondary', 'sm')}
        aria-label={`View ${ticket.title}`}
      >
        <Eye className="h-4 w-4" aria-hidden="true" />
        {labelled && 'View'}
        {!labelled && <span className="sr-only">View</span>}
      </Link>
      {canManage(ticket) && (
        <>
          <Link to={`/tickets/${ticket.id}/edit`} className={buttonClasses('secondary', 'sm')} aria-label={`Edit ${ticket.title}`}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            {labelled ? 'Edit' : <span className="sr-only">Edit</span>}
          </Link>
          <Button variant="ghost" size="sm" className="text-red-700 hover:bg-red-50" onClick={() => onDelete?.(ticket)} aria-label={`Delete ${ticket.title}`}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {labelled ? 'Delete' : <span className="sr-only">Delete</span>}
          </Button>
        </>
      )}
      {actions === 'admin' && (
        <Button variant="secondary" size="sm" onClick={() => onChangeStatus?.(ticket)} aria-label={`Change status of ${ticket.title}`}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {labelled ? 'Status' : <span className="sr-only">Change status</span>}
        </Button>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop / tablet: table */}
      <div className="hidden overflow-x-auto rounded-xl border border-navy-100 bg-white shadow-card md:block">
        <table className="min-w-full divide-y divide-navy-100 text-left text-sm">
          <thead className="bg-navy-50 text-xs font-semibold text-navy-600">
            <tr>
              <th scope="col" className="px-4 py-3">Ticket</th>
              <th scope="col" className="px-4 py-3">ID</th>
              {showCreator && (
                <th scope="col" className="px-4 py-3">Created by</th>
              )}
              <th scope="col" className="px-4 py-3">Priority</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="hidden px-4 py-3 lg:table-cell">Created</th>
              <th scope="col" className="hidden px-4 py-3 lg:table-cell">Updated</th>
              <th scope="col" className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy-100">
            {tickets.map((ticket) => (
              <tr key={ticket.id} className="hover:bg-navy-50/60">
                <td className="max-w-[320px] px-4 py-3">
                  <Link
                    to={detailsPath(ticket, actions, showCreator)}
                    state={linkState}
                    className="font-medium text-navy-900 hover:text-indigo-700 hover:underline"
                  >
                    {truncate(ticket.title, 70)}
                  </Link>
                  {showPreview && <p className="mt-0.5 text-xs text-navy-500">{truncate(ticket.description, 90)}</p>}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-navy-600">{shortTicketId(ticket.id)}</td>
                {showCreator && (
                  <td className="max-w-[220px] px-4 py-3">
                    <p className="truncate font-medium text-navy-800">{ticket.creator?.name ?? 'Unknown user'}</p>
                    <p className="truncate text-xs text-navy-500">{ticket.creator?.email ?? '—'}</p>
                  </td>
                )}
                <td className="px-4 py-3">
                  <PriorityBadge priority={ticket.priority} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={ticket.status} />
                </td>
                <td className="tabular hidden whitespace-nowrap px-4 py-3 text-navy-600 lg:table-cell">{formatDate(ticket.createdAt)}</td>
                <td className="tabular hidden whitespace-nowrap px-4 py-3 text-navy-600 lg:table-cell" title={formatDateTime(ticket.updatedAt)}>
                  {formatDate(ticket.updatedAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">{renderActions(ticket, false)}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: cards */}
      <ul className="space-y-3 md:hidden">
        {tickets.map((ticket) => (
          <li key={ticket.id} className="rounded-xl border border-navy-100 bg-white p-4 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <Link
                to={detailsPath(ticket, actions, showCreator)}
                state={linkState}
                className="min-w-0 break-words font-medium text-navy-900 hover:text-indigo-700"
              >
                {ticket.title}
              </Link>
              <span className="shrink-0 font-mono text-xs text-navy-500">{shortTicketId(ticket.id)}</span>
            </div>
            {showPreview && <p className="mt-1 text-sm text-navy-600">{truncate(ticket.description, 110)}</p>}
            {showCreator && (
              <p className="mt-2 truncate text-xs text-navy-500">
                {ticket.creator?.name ?? 'Unknown user'} · {ticket.creator?.email ?? '—'}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
            <dl className="tabular mt-3 grid grid-cols-2 gap-2 text-xs text-navy-500">
              <div>
                <dt className="font-medium text-navy-600">Created</dt>
                <dd>{formatDate(ticket.createdAt)}</dd>
              </div>
              <div>
                <dt className="font-medium text-navy-600">Updated</dt>
                <dd>{formatDate(ticket.updatedAt)}</dd>
              </div>
            </dl>
            <div className="mt-3 border-t border-navy-100 pt-3">{renderActions(ticket, true)}</div>
          </li>
        ))}
      </ul>
    </>
  );
}
