import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

/**
 * CSRF protection for the cookie-authenticated endpoints (refresh, logout).
 *
 * Layers:
 *  1. The refresh cookie is SameSite (strict by default) and scoped to /api/auth.
 *  2. A custom header (X-Requested-With) is required. Browsers cannot attach it to a
 *     cross-site request without a CORS preflight, and our CORS allowlist rejects that.
 *  3. If the browser sends an Origin header it must be on the allowlist.
 *
 * The access token travels in the Authorization header, so it is not CSRF-prone.
 */
export function csrfGuard(req: Request, _res: Response, next: NextFunction): void {
  const origin = req.get('origin');
  if (origin && !env.clientOrigins.includes(origin)) {
    next(AppError.forbidden('Request origin is not allowed.', 'CSRF_ORIGIN'));
    return;
  }
  if (req.get('x-requested-with') !== 'XMLHttpRequest') {
    next(AppError.forbidden('Missing required request header.', 'CSRF_HEADER'));
    return;
  }
  next();
}
