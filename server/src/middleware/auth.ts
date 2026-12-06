import jwt from 'jsonwebtoken';
import { NextFunction, Request, Response } from 'express';
import { User } from '../models/User';
import { verifyAccessToken } from '../services/token.service';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

/** Verifies the Bearer access token and loads the CURRENT role from the database. */
export const authenticate = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw AppError.unauthorized('Authentication required.', 'TOKEN_MISSING');
  }
  const token = header.slice('Bearer '.length).trim();

  let subject: string;
  try {
    subject = verifyAccessToken(token).sub;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw AppError.unauthorized('Access token expired.', 'TOKEN_EXPIRED');
    }
    throw AppError.unauthorized('Invalid access token.', 'TOKEN_INVALID');
  }

  const user = await User.findById(subject).select('role').lean();
  if (!user) throw AppError.unauthorized('Invalid access token.', 'TOKEN_INVALID');

  req.user = { id: String(user._id), role: user.role };
  next();
});

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (req.user?.role !== 'admin') {
    next(AppError.forbidden());
    return;
  }
  next();
}

/** Narrowing helper for controllers that run behind `authenticate`. */
export function getAuthUser(req: Request): { id: string; role: 'user' | 'admin' } {
  if (!req.user) throw AppError.unauthorized();
  return req.user;
}
