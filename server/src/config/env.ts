import dotenv from 'dotenv';
import { parseDuration } from '../utils/duration';

dotenv.config();

const PLACEHOLDER_PATTERN = /^(replace|change|your|example|todo|secret$|password$)/i;

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

function optional(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function secret(name: string): string {
  const value = required(name);
  if (value.length < 32) {
    throw new Error(`${name} must be at least 32 characters long.`);
  }
  if (PLACEHOLDER_PATTERN.test(value)) {
    throw new Error(`${name} still contains the placeholder from .env.example. Generate a random value.`);
  }
  return value;
}

function parseNodeEnv(value: string | undefined): 'development' | 'production' | 'test' {
  if (value === 'production' || value === 'test') return value;
  return 'development';
}

function parseOrigins(value: string): string[] {
  const origins = value
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  if (origins.length === 0) throw new Error('CLIENT_URL must contain at least one origin.');
  for (const origin of origins) {
    try {
      const url = new URL(origin);
      if (url.origin !== origin) throw new Error('not an origin');
    } catch {
      throw new Error(`CLIENT_URL contains an invalid origin: "${origin}" (expected e.g. http://localhost:5173).`);
    }
  }
  return origins;
}

function parseSameSite(value: string | undefined): 'strict' | 'lax' | 'none' {
  const normalized = (value ?? 'strict').toLowerCase();
  if (normalized === 'strict' || normalized === 'lax' || normalized === 'none') return normalized;
  throw new Error('COOKIE_SAMESITE must be one of: strict, lax, none.');
}

const nodeEnv = parseNodeEnv(process.env.NODE_ENV);
const isProduction = nodeEnv === 'production';

const accessTokenSecret = secret('ACCESS_TOKEN_SECRET');
const refreshTokenSecret = secret('REFRESH_TOKEN_SECRET');
if (accessTokenSecret === refreshTokenSecret) {
  throw new Error('ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET must be different.');
}

const accessTokenExpiresIn = optional('ACCESS_TOKEN_EXPIRES_IN') ?? '15m';
const refreshTokenExpiresIn = optional('REFRESH_TOKEN_EXPIRES_IN') ?? '7d';
const refreshSessionExpiresIn = optional('REFRESH_TOKEN_SESSION_EXPIRES_IN') ?? '1d';

const sameSite = parseSameSite(optional('COOKIE_SAMESITE'));
const secureFromEnv = optional('COOKIE_SECURE');
const cookieSecure = sameSite === 'none' ? true : secureFromEnv ? secureFromEnv === 'true' : isProduction;

const port = Number(optional('PORT') ?? 4000);
if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  throw new Error('PORT must be a valid port number.');
}

const trustProxyRaw = optional('TRUST_PROXY');
const trustProxy = trustProxyRaw !== undefined ? Number(trustProxyRaw) : undefined;
if (trustProxy !== undefined && (!Number.isInteger(trustProxy) || trustProxy < 0)) {
  throw new Error('TRUST_PROXY must be a non-negative integer.');
}

export const env = {
  nodeEnv,
  isProduction,
  port,
  mongoUri: required('MONGODB_URI'),
  accessTokenSecret,
  refreshTokenSecret,
  accessTokenTtlMs: parseDuration(accessTokenExpiresIn, 'ACCESS_TOKEN_EXPIRES_IN'),
  refreshTokenRememberTtlMs: parseDuration(refreshTokenExpiresIn, 'REFRESH_TOKEN_EXPIRES_IN'),
  refreshTokenSessionTtlMs: parseDuration(refreshSessionExpiresIn, 'REFRESH_TOKEN_SESSION_EXPIRES_IN'),
  clientOrigins: parseOrigins(required('CLIENT_URL')),
  cookieSecure,
  cookieSameSite: sameSite,
  trustProxy,
} as const;

export interface AdminSeedEnv {
  name: string;
  email: string;
  password: string;
}

/** Only the seed script needs these, so the API can boot without them. */
export function getAdminSeedEnv(): AdminSeedEnv {
  return {
    name: required('ADMIN_NAME'),
    email: required('ADMIN_EMAIL').toLowerCase(),
    password: required('ADMIN_PASSWORD'),
  };
}
