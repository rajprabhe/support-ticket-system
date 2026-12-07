import { useEffect, useRef } from 'react';
import type { RealtimeEvent } from '../context/SocketContext';
import { useSocket } from './useSocket';

/** Subscribes to realtime events for the lifetime of the component (listener is cleaned up on unmount). */
export function useSocketEvents(handler: (event: RealtimeEvent) => void): void {
  const { subscribe } = useSocket();
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => subscribe((event) => handlerRef.current(event)), [subscribe]);
}

/**
 * Calls `onChange` (debounced) whenever a ticket changes or the socket reconnects.
 * Views use it to silently refetch authoritative data from the REST API.
 */
export function useRealtimeRefresh(onChange: () => void, delayMs = 300): void {
  const { subscribe } = useSocket();
  const callbackRef = useRef(onChange);
  callbackRef.current = onChange;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = subscribe(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => callbackRef.current(), delayMs);
    });
    return () => {
      if (timer) clearTimeout(timer);
      unsubscribe();
    };
  }, [subscribe, delayMs]);
}
