import { Router } from 'express';
import { listAllTickets, updateTicketStatus } from '../controllers/admin.controller';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { listQueryRules, updateStatusRules } from '../validators/ticket.validators';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/tickets', validate(listQueryRules), listAllTickets);
router.patch('/tickets/:id/status', validate(updateStatusRules), updateTicketStatus);

export default router;
