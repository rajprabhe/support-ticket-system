import { Router } from 'express';
import {
  createTicketHandler,
  deleteTicketHandler,
  getTicketHandler,
  listMyTickets,
  updateTicketHandler,
} from '../controllers/ticket.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createTicketRules,
  listQueryRules,
  ticketIdRules,
  updateTicketRules,
} from '../validators/ticket.validators';

const router = Router();

router.use(authenticate);

router.post('/', validate(createTicketRules), createTicketHandler);
// NOTE: must be declared before '/:id'
router.get('/my', validate(listQueryRules), listMyTickets);
router.get('/:id', validate(ticketIdRules), getTicketHandler);
router.patch('/:id', validate(updateTicketRules), updateTicketHandler);
router.delete('/:id', validate(ticketIdRules), deleteTicketHandler);

export default router;
