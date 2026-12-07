import axios from 'axios';
import type { ApiErrorBody } from '../types';

export function getErrorBody(error: unknown): ApiErrorBody | undefined {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (typeof data === 'object' && data !== null && 'message' in data) return data as ApiErrorBody;
  }
  return undefined;
}

export function getErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'Unable to reach the server. Check your connection and try again.';
    if (error.response.status === 403) {
      return getErrorBody(error)?.message ?? 'You do not have permission to perform this action.';
    }
    if (error.response.status === 429) {
      return getErrorBody(error)?.message ?? 'Too many requests. Please wait a moment and try again.';
    }
    return getErrorBody(error)?.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

export function getFieldErrors(error: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  for (const item of getErrorBody(error)?.errors ?? []) {
    if (item.field && !(item.field in result)) result[item.field] = item.message;
  }
  return result;
}

/** True when the API says the resource is missing or not visible to this user. */
export function isNotFoundError(error: unknown): boolean {
  const status = getErrorStatus(error);
  return status === 404 || status === 403 || status === 400 || status === 422;
}
