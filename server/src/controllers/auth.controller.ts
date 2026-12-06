import { Request } from 'express';
import { matchedData } from 'express-validator';
import { User } from '../models/User';
import { registerUser, authenticateUser } from '../services/auth.service';
import {
  REFRESH_COOKIE_NAME,
  SessionContext,
  clearRefreshCookie,
  revokeRefreshSession,
  rotateRefreshSession,
  setRefreshCookie,
  startSession,
} from '../services/token.service';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { toUserDto } from '../utils/mappers';
import { sendSuccess } from '../utils/response';
import { getAuthUser } from '../middleware/auth';

function sessionContext(req: Request): SessionContext {
  return { ip: req.ip, userAgent: req.get('user-agent') ?? undefined };
}

function readRefreshCookie(req: Request): string | undefined {
  const value: unknown = req.cookies?.[REFRESH_COOKIE_NAME];
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = matchedData<{ name: string; email: string; password: string }>(req, {
    locations: ['body'],
  });
  const user = await registerUser({ name, email, password });
  sendSuccess(res, 201, { user: toUserDto(user) }, 'Registration successful. You can now log in.');
});

export const login = asyncHandler(async (req, res) => {
  const { email, password, remember } = matchedData<{ email: string; password: string; remember?: boolean }>(req, {
    locations: ['body'],
  });
  const user = await authenticateUser(email, password);
  const session = await startSession({ id: String(user._id), role: user.role }, remember === true, sessionContext(req));
  setRefreshCookie(res, session);
  sendSuccess(res, 200, { user: toUserDto(user), accessToken: session.accessToken }, 'Login successful.');
});

export const refresh = asyncHandler(async (req, res) => {
  const token = readRefreshCookie(req);
  if (!token) throw AppError.unauthorized('Not authenticated.', 'REFRESH_MISSING');
  try {
    const session = await rotateRefreshSession(token, sessionContext(req));
    setRefreshCookie(res, session);
    sendSuccess(res, 200, { user: toUserDto(session.user), accessToken: session.accessToken });
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 401) clearRefreshCookie(res);
    throw error;
  }
});

export const logout = asyncHandler(async (req, res) => {
  const token = readRefreshCookie(req);
  if (token) await revokeRefreshSession(token);
  clearRefreshCookie(res);
  sendSuccess(res, 200, null, 'Logged out successfully.');
});

export const me = asyncHandler(async (req, res) => {
  const { id } = getAuthUser(req);
  const user = await User.findById(id);
  if (!user) throw AppError.unauthorized('Invalid access token.', 'TOKEN_INVALID');
  sendSuccess(res, 200, { user: toUserDto(user) });
});
