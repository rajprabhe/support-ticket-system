import { Router } from 'express';
import adminRoutes from './admin.routes';
import authRoutes from './auth.routes';
import dashboardRoutes from './dashboard.routes';
import ticketRoutes from './ticket.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', time: new Date().toISOString() } });
});


router.use('/auth', authRoutes);
router.use('/tickets', ticketRoutes);
router.use('/admin', adminRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
