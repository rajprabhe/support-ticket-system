import axios, { AxiosError, AxiosHeaders, InternalAxiosRequestConfig } from 'axios';
import type { ApiErrorBody, ApiSuccess, AuthPayload } from '../types';

export const API_URL: string = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api').replace(/\/+$/, '');

export const SOCKET_URL: string = import.meta.env.VITE_SOCKET_URL ?? new URL(API_URL).origin;

// ---------------------------------------------------------------- token storage
// The access token lives in memory only. The refresh token is an HttpOnly cookie that
// JavaScript can never read, and nothing is written to localStorage/sessionStorage.
let accessToken: string | null = null;

export const getAccessToken = (): string | null => accessToken;
export const setAccessToken = (token: string | null): void => {
  accessToken = token;
};

// ----------------------------------------------------------- auth failure bridge
let authFailureHandler: (() => void) | null = null;

export function setAuthFailureHandler(handler: (() => void) | null): void {
  authFailureHandler = handler;
}

export function triggerAuthFailure(): void {
  setAccessToken(null);
  authFailureHandler?.();
}

// -------------------------------------------------------------------- instances
const defaultHeaders = { 'X-Requested-With': 'XMLHttpRequest' };

/** Main instance: attaches the access token and transparently refreshes it. */
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // only ever used against the API origin
  headers: defaultHeaders,
  timeout: 15_000,
});

/** Interceptor-free instance used for the refresh call itself (prevents retry loops). */
const bare = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: defaultHeaders,
  timeout: 15_000,
});

// ---------------------------------------------------------- single-flight refresh
let refreshPromise: Promise<AuthPayload> | null = null;

/**
 * Exchanges the refresh cookie for a new access token. Concurrent callers (several failed
 * requests, React StrictMode, the socket) share ONE in-flight request, so rotation can't race.
 */
export function refreshAccessToken(): Promise<AuthPayload> {
  const inFlight =
    refreshPromise ??
    bare
      .post<ApiSuccess<AuthPayload>>('/auth/refresh')
      .then((response) => {
        setAccessToken(response.data.data.accessToken);
        return response.data.data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  refreshPromise = inFlight;
  return inFlight;
}

// ------------------------------------------------------------------ interceptors
api.interceptors.request.use((config) => {
  if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`);
  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];
const REFRESHABLE_CODES = ['TOKEN_EXPIRED', 'TOKEN_MISSING'];

function isAuthPath(url: string | undefined): boolean {
  return AUTH_PATHS.some((path) => url?.startsWith(path));
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorBody>) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;
    const code = error.response?.data?.code;

    const shouldRefresh =
      original !== undefined &&
      status === 401 &&
      !original._retry &&
      !isAuthPath(original.url) &&
      code !== undefined &&
      REFRESHABLE_CODES.includes(code);

    if (!shouldRefresh || !original) return Promise.reject(error);

    original._retry = true; // at most ONE refresh + retry per request
    try {
      const { accessToken: fresh } = await refreshAccessToken();
      original.headers = AxiosHeaders.from(original.headers);
      original.headers.set('Authorization', `Bearer ${fresh}`);
      return await api(original);
    } catch (refreshError) {
      // Only treat it as a lost session when the refresh itself was rejected.
      if (axios.isAxiosError(refreshError) && refreshError.config?.url === '/auth/refresh' && refreshError.response?.status === 401) {
        triggerAuthFailure();
        return Promise.reject(error);
      }
      return Promise.reject(refreshError);
    }
  },
);
