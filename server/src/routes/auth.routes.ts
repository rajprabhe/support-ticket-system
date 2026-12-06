import { Router } from 'express';
import { login, logout, me, refresh, register } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { csrfGuard } from '../middleware/csrf';
import { loginLimiter, refreshLimiter, registerLimiter } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { loginRules, registerRules } from '../validators/auth.validators';

const router = Router();

router.post('/register', registerLimiter, validate(registerRules), register);
router.post('/login', loginLimiter, validate(loginRules), login);
router.post('/refresh', refreshLimiter, csrfGuard, refresh);
router.post('/logout', csrfGuard, logout);
router.get('/me', authenticate, me);

export default router;
