import { randomUUID } from 'crypto';
import { CookieOptions, Response } from 'express';
import jwt from 'jsonwebtoken';
import { HydratedDocument, Types } from 'mongoose';
import { env } from '../config/env';
import { RefreshSession } from '../models/RefreshSession';
import { IUser, User, UserRole } from '../models/User';
import { AppError } from '../utils/AppError';

export const REFRESH_COOKIE_NAME = 'refreshToken';
/** Cookie is only ever sent to the auth endpoints. */
const REFRESH_COOKIE_PATH = '/api/auth';
/**
 * Two tabs may refresh at the same moment after a reload. A just-rotated token
 * is therefore accepted again for a few seconds instead of being treated as theft.
 */
const ROTATION_GRACE_MS = 10_000;

export interface SessionContext {
  ip?: string;
  userAgent?: string;
}

export interface IssuedSession {
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
  remember: boolean;
}

// ---------------------------------------------------------------- access tokens

export function signAccessToken(user: { id: string; role: UserRole }): string {
  return jwt.sign({ role: user.role }, env.accessTokenSecret, {
    subject: user.id,
    algorithm: 'HS256',
    expiresIn: Math.floor(env.accessTokenTtlMs / 1000),
  });
}

/** Throws jwt.TokenExpiredError / jwt.JsonWebTokenError when the token is not acceptable. */
export function verifyAccessToken(token: string): { sub: string } {
  const decoded = jwt.verify(token, env.accessTokenSecret, { algorithms: ['HS256'] });
  if (typeof decoded === 'string' || typeof decoded.sub !== 'string') {
    throw new jwt.JsonWebTokenError('Invalid token payload');
  }
  return { sub: decoded.sub };
}

// --------------------------------------------------------------- refresh tokens

function refreshTtlMs(remember: boolean): number {
  return remember ? env.refreshTokenRememberTtlMs : env.refreshTokenSessionTtlMs;
}

async function createRefreshToken(
  userId: string,
  remember: boolean,
  ctx: SessionContext,
  jti: string = randomUUID(),
): Promise<{ token: string; expiresAt: Date }> {
  const ttlMs = refreshTtlMs(remember);
  const expiresAt = new Date(Date.now() + ttlMs);
  const token = jwt.sign({}, env.refreshTokenSecret, {
    subject: userId,
    jwtid: jti,
    algorithm: 'HS256',
    expiresIn: Math.floor(ttlMs / 1000),
  });
  await RefreshSession.create({
    jti,
    user: new Types.ObjectId(userId),
    remember,
    expiresAt,
    ip: ctx.ip,
    userAgent: ctx.userAgent?.slice(0, 300),
  });
  return { token, expiresAt };
}

export async function startSession(
  user: { id: string; role: UserRole },
  remember: boolean,
  ctx: SessionContext,
): Promise<IssuedSession> {
  const refresh = await createRefreshToken(user.id, remember, ctx);
  return {
    accessToken: signAccessToken(user),
    refreshToken: refresh.token,
    refreshExpiresAt: refresh.expiresAt,
    remember,
  };
}

export async function revokeAllSessionsForUser(userId: string): Promise<void> {
  await RefreshSession.updateMany(
    { user: new Types.ObjectId(userId), revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
}

function decodeRefreshToken(rawToken: string, ignoreExpiration = false): { jti: string; sub: string } | null {
  try {
    const decoded = jwt.verify(rawToken, env.refreshTokenSecret, { algorithms: ['HS256'], ignoreExpiration });
    if (typeof decoded === 'string' || typeof decoded.jti !== 'string' || typeof decoded.sub !== 'string') {
      return null;
    }
    return { jti: decoded.jti, sub: decoded.sub };
  } catch {
    return null;
  }
}

/**
 * Validates a refresh token, revokes it and issues a new access/refresh pair (rotation).
 * Presenting an already-rotated token outside the grace window is treated as token theft
 * and revokes every session of that user.
 */
export async function rotateRefreshSession(
  rawToken: string,
  ctx: SessionContext,
): Promise<IssuedSession & { user: HydratedDocument<IUser> }> {
  const invalid = () => AppError.unauthorized('Your session has expired. Please log in again.', 'REFRESH_INVALID');

  const decoded = decodeRefreshToken(rawToken);
  if (!decoded) throw invalid();

  const session = await RefreshSession.findOne({ jti: decoded.jti });
  if (!session || String(session.user) !== decoded.sub) throw invalid();

  const user = await User.findById(decoded.sub);
  if (!user) {
    await revokeAllSessionsForUser(decoded.sub);
    throw invalid();
  }

  const newJti = randomUUID();

  // Atomic claim: only one concurrent request can flip revokedAt from null.
  const claimed = await RefreshSession.findOneAndUpdate(
    { jti: decoded.jti, revokedAt: null },
    { $set: { revokedAt: new Date(), replacedByJti: newJti } },
    { new: true },
  );

  if (!claimed) {
    const current = await RefreshSession.findOne({ jti: decoded.jti });
    const wasRotated = Boolean(current?.replacedByJti);
    const withinGrace = Boolean(
      current?.revokedAt && Date.now() - current.revokedAt.getTime() <= ROTATION_GRACE_MS,
    );
    if (wasRotated && withinGrace) {
      // Benign race between tabs: hand out a fresh session without revoking anything else.
    } else if (wasRotated) {
      await revokeAllSessionsForUser(decoded.sub); // reuse of an old token
      throw invalid();
    } else {
      throw invalid(); // revoked by logout
    }
  }

  const userId = String(user._id);
  const refresh = await createRefreshToken(userId, session.remember, ctx, newJti);
  return {
    user,
    accessToken: signAccessToken({ id: userId, role: user.role }),
    refreshToken: refresh.token,
    refreshExpiresAt: refresh.expiresAt,
    remember: session.remember,
  };
}

/** Revokes the session behind a refresh token (used by logout). Never throws on bad tokens. */
export async function revokeRefreshSession(rawToken: string): Promise<void> {
  const decoded = decodeRefreshToken(rawToken, true);
  if (!decoded) return;
  await RefreshSession.updateOne({ jti: decoded.jti, revokedAt: null }, { $set: { revokedAt: new Date() } });
}

// ---------------------------------------------------------------------- cookies

function baseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: REFRESH_COOKIE_PATH,
  };
}

export function setRefreshCookie(res: Response, session: IssuedSession): void {
  const options: CookieOptions = { ...baseCookieOptions() };
  // "Remember me" => persistent cookie. Otherwise a browser-session cookie.
  if (session.remember) options.maxAge = Math.max(0, session.refreshExpiresAt.getTime() - Date.now());
  res.cookie(REFRESH_COOKIE_NAME, session.refreshToken, options);
}

export function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, baseCookieOptions());
}
