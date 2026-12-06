import { useReducer, useEffect, useCallback, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { fetchSidebarStatsApi, SidebarStats } from '@/features/dashboard/business/api/dashboard.api';

type State = {
  data: SidebarStats | null;
  isLoading: boolean;
  error: string | null;
};

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: SidebarStats }
  | { type: 'FETCH_ERROR'; payload: string };

const sidebarCache = new Map<string, { data: SidebarStats; timestamp: number }>();
const CACHE_TTL_MS = 60_000;

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoading: true, error: null };
    case 'FETCH_SUCCESS':
      return { ...state, data: action.payload, isLoading: false, error: null };
    case 'FETCH_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    default:
      return state;
  }
}

export default function useSidebarStats() {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;
  const abortRef = useRef<AbortController | null>(null);

  const [state, dispatch] = useReducer(reducer, {
    data: null,
    isLoading: true,
    error: null,
  });

  const loadData = useCallback(
    async (force = false) => {
      if (!tenantId) return;

      const cached = sidebarCache.get(tenantId);
      if (!force && cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
        dispatch({ type: 'FETCH_SUCCESS', payload: cached.data });
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      dispatch({ type: 'FETCH_START' });
      try {
        const data = await fetchSidebarStatsApi(tenantId, controller.signal);
        if (!controller.signal.aborted) {
          sidebarCache.set(tenantId, { data, timestamp: Date.now() });
          dispatch({ type: 'FETCH_SUCCESS', payload: data });
        }
      } catch (err: unknown) {
        if (controller.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        const message = err instanceof Error ? err.message : 'Error al cargar indicadores';
        dispatch({ type: 'FETCH_ERROR', payload: message });
      }
    },
    [tenantId]
  );

  useEffect(() => {
    void loadData(false);
    return () => {
      abortRef.current?.abort();
    };
  }, [loadData]);

  return {
    ...state,
    refresh: () => loadData(true),
  };
}
