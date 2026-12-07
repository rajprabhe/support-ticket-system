import { Bell } from 'lucide-react';
import { ReactNode, createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Socket, io } from 'socket.io-client';
import { SOCKET_URL, getAccessToken, refreshAccessToken, triggerAuthFailure } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import type { TicketPriority, TicketStatus } from '../types';

export type TicketEventName = 'ticket:created' | 'ticket:updated' | 'ticket:deleted' | 'ticket:statusChanged';

export interface TicketEventPayload {
  eventId: string;
  ticket: {
    id: string;
    title: string;
    status: TicketStatus;
    priority: TicketPriority;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
  };
  previousStatus?: TicketStatus;
}

interface NotificationPayload {
  eventId: string;
  notification: { id: string; type: string; message: string; ticketId: string; createdAt: string };
}

export type RealtimeEvent = { name: TicketEventName; payload: TicketEventPayload } | { name: 'socket:reconnected' };

export type RealtimeListener = (event: RealtimeEvent) => void;

export interface SocketContextValue {
  isConnected: boolean;
  /** Subscribes to de-duplicated realtime events. Returns an unsubscribe function. */
  subscribe: (listener: RealtimeListener) => () => void;
}

export const SocketContext = createContext<SocketContextValue | undefined>(undefined);

const TICKET_EVENTS: TicketEventName[] = ['ticket:created', 'ticket:updated', 'ticket:deleted', 'ticket:statusChanged'];
const AUTH_ERROR_CODES = ['TOKEN_EXPIRED', 'TOKEN_MISSING', 'TOKEN_INVALID'];

export function SocketProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const userId = user?.id ?? null;
  const [isConnected, setIsConnected] = useState(false);
  const listeners = useRef(new Set<RealtimeListener>());
  const seenEvents = useRef<string[]>([]);

  const subscribe = useCallback((listener: RealtimeListener) => {
    listeners.current.add(listener);
    return () => {
      listeners.current.delete(listener);
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setIsConnected(false);
      return undefined;
    }

    // `auth` is a function so every (re)connection attempt sends the CURRENT access token.
    const socket: Socket = io(SOCKET_URL, {
      withCredentials: true,
      auth: (callback) => callback({ token: getAccessToken() }),
    });

    let hasConnectedBefore = false;
    let authRetries = 0;

    const dispatch = (event: RealtimeEvent) => {
      listeners.current.forEach((listener) => {
        try {
          listener(event);
        } catch (error) {
          console.error('[realtime] listener failed', error);
        }
      });
    };

    /** The same event can arrive twice (reconnects, multiple rooms): ignore repeats. */
    const isDuplicate = (eventId: string): boolean => {
      if (seenEvents.current.includes(eventId)) return true;
      seenEvents.current.push(eventId);
      if (seenEvents.current.length > 200) seenEvents.current.shift();
      return false;
    };

    socket.on('connect', () => {
      setIsConnected(true);
      authRetries = 0;
      // After a drop, anything may have changed while we were away: tell views to refetch.
      if (hasConnectedBefore) dispatch({ name: 'socket:reconnected' });
      hasConnectedBefore = true;
    });

    socket.on('disconnect', () => setIsConnected(false));

    socket.on('connect_error', (error: Error & { data?: { code?: string } }) => {
      setIsConnected(false);
      const code = error.data?.code;
      // An expired access token is rejected during the handshake and not retried automatically.
      if (code && AUTH_ERROR_CODES.includes(code) && authRetries < 1) {
        authRetries += 1;
        refreshAccessToken()
          .then(() => socket.connect())
          .catch(() => {
            if (!getAccessToken()) triggerAuthFailure();
          });
      }
    });

    for (const name of TICKET_EVENTS) {
      socket.on(name, (payload: TicketEventPayload) => {
        if (isDuplicate(payload.eventId)) return;
        dispatch({ name, payload });
      });
    }

    socket.on('notification:new', (payload: NotificationPayload) => {
      if (isDuplicate(payload.eventId)) return;
      toast(payload.notification.message, { icon: <Bell size={18} aria-hidden="true" /> });
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      setIsConnected(false);
    };
    // Reconnect only when the signed-in account changes, not on every token refresh.
  }, [isAuthenticated, userId]);

  const value = useMemo<SocketContextValue>(() => ({ isConnected, subscribe }), [isConnected, subscribe]);

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
