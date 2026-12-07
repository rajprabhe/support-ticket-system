import { z } from 'zod';

// Keep in sync with server/src/models/Ticket.ts
export const TITLE_MIN = 3;
export const TITLE_MAX = 120;
export const DESCRIPTION_MIN = 10;
export const DESCRIPTION_MAX = 2000;

export const ticketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(TITLE_MIN, `Title must be at least ${TITLE_MIN} characters.`)
    .max(TITLE_MAX, `Title must be at most ${TITLE_MAX} characters.`),
  description: z
    .string()
    .trim()
    .min(DESCRIPTION_MIN, `Description must be at least ${DESCRIPTION_MIN} characters.`)
    .max(DESCRIPTION_MAX, `Description must be at most ${DESCRIPTION_MAX} characters.`),
  priority: z.enum(['Low', 'Medium', 'High'], { errorMap: () => ({ message: 'Select a priority.' }) }),
});
export type TicketFormValues = z.infer<typeof ticketSchema>;
