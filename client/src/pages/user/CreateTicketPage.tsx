import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { createTicket } from '../../api/tickets.api';
import { PageHeader } from '../../components/common/PageHeader';
import { TicketForm } from '../../components/tickets/TicketForm';
import { Card } from '../../components/ui/Card';

export function CreateTicketPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Create Ticket" description="Tell us what is going on and we will get back to you." />
      <Card className="p-5 sm:p-6">
        <TicketForm
          defaultValues={{ title: '', description: '', priority: 'Medium' }}
          submitLabel="Create ticket"
          cancelTo="/tickets"
          onSubmit={async (values) => {
            const ticket = await createTicket(values); // throws on failure; the form keeps its values
            toast.success('Ticket created successfully.');
            navigate(`/tickets/${ticket.id}`);
          }}
        />
      </Card>
    </div>
  );
}
