import { Model, Schema, Types, model, models } from 'mongoose';

export const TICKET_PRIORITIES = ['Low', 'Medium', 'High'] as const;
export const TICKET_STATUSES = ['Open', 'In Progress', 'Resolved'] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_TITLE_MIN = 3;
export const TICKET_TITLE_MAX = 120;
export const TICKET_DESCRIPTION_MIN = 10;
export const TICKET_DESCRIPTION_MAX = 2000;

export interface ITicket {
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ticketSchema = new Schema<ITicket>(
  {
    title: { type: String, required: true, trim: true, minlength: TICKET_TITLE_MIN, maxlength: TICKET_TITLE_MAX },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: TICKET_DESCRIPTION_MIN,
      maxlength: TICKET_DESCRIPTION_MAX,
    },
    priority: { type: String, enum: TICKET_PRIORITIES, required: true, default: 'Medium' },
    status: { type: String, enum: TICKET_STATUSES, required: true, default: 'Open' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

// "My tickets" listing: owner + optional status filter, sorted by created / updated date
ticketSchema.index({ createdBy: 1, status: 1, createdAt: -1 });
ticketSchema.index({ createdBy: 1, priority: 1, createdAt: -1 });
ticketSchema.index({ createdBy: 1, updatedAt: -1 });
// Admin listing and dashboard aggregations
ticketSchema.index({ status: 1, createdAt: -1 });
ticketSchema.index({ priority: 1, createdAt: -1 });
ticketSchema.index({ createdAt: -1 });
ticketSchema.index({ updatedAt: -1 });

export const Ticket: Model<ITicket> =
  (models.Ticket as Model<ITicket> | undefined) ?? model<ITicket>('Ticket', ticketSchema);
