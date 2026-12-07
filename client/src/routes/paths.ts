import type { Role } from '../types';

export function homePathFor(role: Role): string {
  return role === 'admin' ? '/admin/dashboard' : '/dashboard';
}

/** Returns the page to open after login: the originally requested one if this role may open it. */
export function postLoginPath(role: Role, from: string | undefined): string {
  if (from && from.startsWith('/') && !from.startsWith('//') && from !== '/login' && from !== '/register') {
    const isAdminPath = from === '/admin' || from.startsWith('/admin/');
    if (role === 'admin' && isAdminPath) return from;
    if (role === 'user' && !isAdminPath && from !== '/') return from;
  }
  return homePathFor(role);
}
