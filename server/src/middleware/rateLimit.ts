import { Request, Response } from 'express';
import rateLimit from 'express-rate-limit';

function limiter(options: { windowMs: number; limit: number; message: string; skipSuccessfulRequests?: boolean }) {
  return rateLimit({
    windowMs: options.windowMs,
    limit: options.limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests: options.skipSuccessfulRequests ?? false,
    handler: (_req: Request, res: Response) => {
      res.status(429).json({ success: false, code: 'RATE_LIMITED', message: options.message });
    },
  });
}

const FIFTEEN_MINUTES = 15 * 60 * 1000;

/** Brute-force protection: only failed logins count. */
export const loginLimiter = limiter({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  skipSuccessfulRequests: true,
  message: 'Too many login attempts. Please try again in a few minutes.',
});

export const registerLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  message: 'Too many registration attempts. Please try again later.',
});

export const refreshLimiter = limiter({
  windowMs: FIFTEEN_MINUTES,
  limit: 100,
  message: 'Too many session refresh attempts. Please try again later.',
});

export const apiLimiter = limiter({
  windowMs: 60 * 1000,
  limit: 300,
  message: 'Too many requests. Please slow down.',
});
