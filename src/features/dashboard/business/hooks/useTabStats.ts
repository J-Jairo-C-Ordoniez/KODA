import { useReducer, useEffect, useCallback, useRef } from 'react';
import { useSession } from 'next-auth/react';
import {
  fetchGeneralStatsApi,
  fetchFinanceStatsApi,
  fetchInventoryStatsApi,
  fetchSalesSummaryStatsApi,
  fetchPaymentsSummaryStatsApi,
  type FinancePeriod,
  type InventoryPeriod,
  type SalesHistoryPeriod,
} from '@/features/dashboard/business/api/dashboard.api';

type SummaryTab = 'view-general' | 'finances' | 'inventory' | 'sales' | 'payments' | string;

export interface TabQueryOptions {
  trendDays?: 7 | 30;
  period?: FinancePeriod;
  inventoryPeriod?: InventoryPeriod;
  salesPeriod?: SalesHistoryPeriod;
  salesPage?: number;
  paymentsPeriod?: SalesHistoryPeriod;
  paymentsPage?: number;
}

type State<T> = {
  data: T | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  lastUpdatedAt: Date | null;
};

type Action<T> =
  | { type: 'FETCH_START'; hasCachedData: boolean }
  | { type: 'FETCH_SUCCESS'; payload: T; updatedAt: Date }
  | { type: 'FETCH_ERROR'; payload: string };

const tabCache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL_MS = 60_000;

function getCacheKey(tenantId: string, activeTab: SummaryTab, options?: TabQueryOptions): string {
  if (activeTab === 'view-general') {
    return `${tenantId}:view-general:${options?.trendDays ?? 30}`;
  }
  if (activeTab === 'finances') {
    return `${tenantId}:finances:${options?.period ?? 'current_month'}`;
  }
  if (activeTab === 'inventory') {
    return `${tenantId}:inventory:${options?.inventoryPeriod ?? 'last_30_days'}`;
  }
  if (activeTab === 'sales') {
    return `${tenantId}:sales:${options?.salesPeriod ?? 'today'}:${options?.salesPage ?? 1}`;
  }
  if (activeTab === 'payments') {
    return `${tenantId}:payments:${options?.paymentsPeriod ?? 'today'}:${options?.paymentsPage ?? 1}`;
  }
  return `${tenantId}:${activeTab}`;
}

function reducer<T>(state: State<T>, action: Action<T>): State<T> {
  switch (action.type) {
    case 'FETCH_START':
      return {
        ...state,
        isLoading: !action.hasCachedData,
        isRefreshing: action.hasCachedData,
        error: null,
      };

    case 'FETCH_SUCCESS':
      return {
        ...state,
        data: action.payload,
        isLoading: false,
        isRefreshing: false,
        error: null,
        lastUpdatedAt: action.updatedAt,
      };

    case 'FETCH_ERROR':
      return {
        ...state,
        isLoading: false,
        isRefreshing: false,
        error: action.payload,
      };

    default:
      return state;
  }
}

export default function useTabStats<T>(activeTab: SummaryTab, options?: TabQueryOptions) {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;
  const trendDays = options?.trendDays ?? 30;
  const period = options?.period ?? 'current_month';
  const inventoryPeriod = options?.inventoryPeriod ?? 'last_30_days';
  const salesPeriod = options?.salesPeriod ?? 'today';
  const salesPage = options?.salesPage ?? 1;
  const paymentsPeriod = options?.paymentsPeriod ?? 'today';
  const paymentsPage = options?.paymentsPage ?? 1;
  const abortRef = useRef<AbortController | null>(null);

  const [state, dispatch] = useReducer(reducer<T>, {
    data: null,
    isLoading: true,
    isRefreshing: false,
    error: null,
    lastUpdatedAt: null,
  });

  const loadTabData = useCallback(
    async (force = false) => {
      if (!activeTab || !tenantId) return;

      const cacheKey = getCacheKey(tenantId, activeTab, {
        trendDays,
        period,
        inventoryPeriod,
        salesPeriod,
        salesPage,
        paymentsPeriod,
        paymentsPage,
      });
      const cached = tabCache.get(cacheKey);
      const isFresh = cached && Date.now() - cached.timestamp < CACHE_TTL_MS;

      if (cached) {
        dispatch({
          type: 'FETCH_SUCCESS',
          payload: cached.data as T,
          updatedAt: new Date(cached.timestamp),
        });
        if (!force && isFresh) {
          return;
        }
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      dispatch({ type: 'FETCH_START', hasCachedData: Boolean(cached) });

      try {
        let data: T | null = null;

        switch (activeTab) {
          case 'view-general':
            data = (await fetchGeneralStatsApi(tenantId, trendDays, controller.signal)) as T;
            break;

          case 'finances':
            data = (await fetchFinanceStatsApi(tenantId, period, controller.signal)) as T;
            break;

          case 'inventory':
            data = (await fetchInventoryStatsApi(tenantId, inventoryPeriod, controller.signal)) as T;
            break;

          case 'sales':
            data = (await fetchSalesSummaryStatsApi(
              tenantId,
              salesPeriod,
              salesPage,
              20,
              controller.signal
            )) as T;
            break;

          case 'payments':
            data = (await fetchPaymentsSummaryStatsApi(
              tenantId,
              paymentsPeriod,
              paymentsPage,
              20,
              controller.signal
            )) as T;
            break;
        }

        if (!controller.signal.aborted && data !== null) {
          const now = Date.now();
          tabCache.set(cacheKey, { data, timestamp: now });
          dispatch({
            type: 'FETCH_SUCCESS',
            payload: data,
            updatedAt: new Date(now),
          });
        }
      } catch (err: unknown) {
        if (controller.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        const message =
          err instanceof Error ? err.message : 'No pudimos cargar la información en este momento.';
        dispatch({
          type: 'FETCH_ERROR',
          payload: message,
        });
      }
    },
    [activeTab, tenantId, trendDays, period, inventoryPeriod, salesPeriod, salesPage, paymentsPeriod, paymentsPage]
  );

  useEffect(() => {
    void loadTabData(false);
    return () => {
      abortRef.current?.abort();
    };
  }, [loadTabData]);

  const refresh = useCallback(() => {
    return loadTabData(true);
  }, [loadTabData]);

  return {
    ...state,
    refresh,
  };
}
