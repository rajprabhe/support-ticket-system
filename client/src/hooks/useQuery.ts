import { useCallback, useEffect, useRef, useState } from 'react';

export interface QueryState<T> {
  data: T | null;
  error: unknown;
  /** True during a visible (non-silent) load. */
  isLoading: boolean;
  /** Re-fetches. `silent: true` keeps the current content on screen (used for realtime refreshes). */
  refetch: (options?: { silent?: boolean }) => Promise<void>;
  setData: (data: T | null) => void;
}

/**
 * Small data-fetching hook. Re-runs when `deps` change and ignores out-of-order responses.
 */
export function useQuery<T>(fetcher: () => Promise<T>, deps: ReadonlyArray<unknown>): QueryState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const requestId = useRef(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(async (silent: boolean) => {
    const id = ++requestId.current;
    if (!silent) {
      setIsLoading(true);
      setError(null);
    }
    try {
      const result = await fetcherRef.current();
      if (!mounted.current || id !== requestId.current) return;
      setData(result);
      setError(null);
    } catch (caught) {
      if (!mounted.current || id !== requestId.current) return;
      setError(caught);
    } finally {
      if (mounted.current && id === requestId.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void run(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, ...deps]);

  const refetch = useCallback((options?: { silent?: boolean }) => run(options?.silent === true), [run]);

  return { data, error, isLoading, refetch, setData };
}
