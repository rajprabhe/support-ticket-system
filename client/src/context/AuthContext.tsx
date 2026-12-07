import { ReactNode, createContext, useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { LoginInput, loginRequest, logoutRequest, meRequest } from '../api/auth.api';
import { refreshAccessToken, setAccessToken, setAuthFailureHandler } from '../api/client';
import type { User } from '../types';

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  /** True while the initial session restore (refresh cookie) is running. */
  isLoading: boolean;
  login: (input: LoginInput) => Promise<User>;
  logout: () => Promise<void>;
  /** Exchanges the refresh cookie for a new access token. Resolves to whether a session exists. */
  refreshSession: () => Promise<boolean>;
  fetchCurrentUser: () => Promise<User | null>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async (): Promise<boolean> => {
    try {
      const payload = await refreshAccessToken();
      setUser(payload.user);
      return true;
    } catch {
      setAccessToken(null);
      setUser(null);
      return false;
    }
  }, []);

  const fetchCurrentUser = useCallback(async (): Promise<User | null> => {
    try {
      const current = await meRequest();
      setUser(current);
      return current;
    } catch {
      return null;
    }
  }, []);

  const login = useCallback(async (input: LoginInput): Promise<User> => {
    const payload = await loginRequest(input);
    setAccessToken(payload.accessToken);
    setUser(payload.user);
    return payload.user;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutRequest();
    } catch {
      // The server session may already be gone; the local state is cleared regardless.
    }
    setAccessToken(null);
    setUser(null);
    toast.success('You have been logged out.');
  }, []);

  // Called by the Axios layer when a refresh is rejected (expired / revoked session)
  useEffect(() => {
    setAuthFailureHandler(() => {
      setUser(null);
      toast.error('Your session has expired. Please log in again.', { id: 'session-expired' });
    });
    return () => setAuthFailureHandler(null);
  }, []);

  // Restore the session after a page reload. refreshAccessToken() is single-flight, so React
  // StrictMode's double effect run shares one request instead of rotating the token twice.
  useEffect(() => {
    let active = true;
    void refreshSession().finally(() => {
      if (active) setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, [refreshSession]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: user !== null, isLoading, login, logout, refreshSession, fetchCurrentUser }),
    [user, isLoading, login, logout, refreshSession, fetchCurrentUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
