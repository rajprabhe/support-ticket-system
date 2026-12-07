import { useEffect, useState } from 'react';
import { TICKET_STATUSES, Ticket, TicketStatus } from '../../types';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Select } from '../ui/Select';
import { StatusBadge } from '../ui/Badge';

interface StatusDialogProps {
  ticket: Ticket | null;
  isSaving: boolean;
  onConfirm: (status: TicketStatus) => void;
  onCancel: () => void;
}

/** Admin: pick a new status and confirm explicitly. */
export function StatusDialog({ ticket, isSaving, onConfirm, onCancel }: StatusDialogProps) {
  const [status, setStatus] = useState<TicketStatus>('Open');

  useEffect(() => {
    if (ticket) setStatus(ticket.status);
  }, [ticket]);

  return (
    <Modal
      open={ticket !== null}
      title="Change ticket status"
      description={ticket ? `“${ticket.title}”` : undefined}
      onClose={onCancel}
      busy={isSaving}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={() => onConfirm(status)} isLoading={isSaving} disabled={!ticket || status === ticket.status}>
            Update status
          </Button>
        </>
      }
    >
      {ticket && (
        <div className="space-y-4">
          <p className="flex items-center gap-2 text-sm text-navy-600">
            Current status: <StatusBadge status={ticket.status} />
          </p>
          <Select label="New status" value={status} onChange={(event) => setStatus(event.target.value as TicketStatus)} disabled={isSaving}>
            {TICKET_STATUSES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </div>
      )}
    </Modal>
  );
}
