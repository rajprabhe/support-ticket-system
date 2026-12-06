import { Router } from 'express';
import { dashboardStats } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/stats', authenticate, dashboardStats);

export default router;
