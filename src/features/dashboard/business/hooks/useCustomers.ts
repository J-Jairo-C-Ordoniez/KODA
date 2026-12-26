import { useReducer, useCallback, useEffect, useState, useRef } from 'react';
import { useSession } from 'next-auth/react';
import {
  CustomersApiError,
  Customer,
  CustomerFilterType,
  CustomerHistoryData,
  SaveCustomerDto,
  RegisterPaymentDto,
  fetchCustomersPageApi,
  fetchCustomerHistoryApi,
  saveCustomerApi,
  registerPaymentApi,
  deleteCustomerApi,
} from '@/features/dashboard/business/api/customers.api';

export type { CustomerFilterType };

const CUSTOMERS_PAGE_SIZE = 12;

type SummaryCounts = {
  totalWithDebt: number;
  totalPaid: number;
  totalDebtSum: number;
};

type State = {
  customers: Customer[];
  page: number;
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  isSaving: boolean;
  error: string | null;
  historyError: string | null;
  summary: SummaryCounts;
};

type Action =
  | { type: 'FETCH_START'; append: boolean }
  | {
      type: 'FETCH_SUCCESS';
      items: Customer[];
      page: number;
      hasMore: boolean;
      summary: SummaryCounts;
      append: boolean;
    }
  | { type: 'FETCH_ERROR'; error: string }
  | { type: 'SET_SAVING'; value: boolean }
  | { type: 'SET_HISTORY_ERROR'; error: string | null }
  | { type: 'UPSERT_LOCAL'; customer: Customer; isNew: boolean; filterType: CustomerFilterType }
  | { type: 'APPLY_PAYMENT_LOCAL'; customerId: string; amount: number; filterType: CustomerFilterType }
  | { type: 'REMOVE_LOCAL'; customerId: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'FETCH_START':
      return {
        ...state,
        isLoading: !action.append && state.customers.length === 0,
        isLoadingMore: action.append,
        error: null,
      };

    case 'FETCH_SUCCESS': {
      if (!action.append) {
        return {
          ...state,
          customers: action.items,
          page: action.page,
          hasMore: action.hasMore,
          summary: action.summary,
          isLoading: false,
          isLoadingMore: false,
          error: null,
        };
      }
      const existingIds = new Set(state.customers.map((c) => c.customerId));
      const uniqueNew = action.items.filter((c) => !existingIds.has(c.customerId));
      return {
        ...state,
        customers: [...state.customers, ...uniqueNew],
        page: action.page,
        hasMore: action.hasMore,
        summary: action.summary,
        isLoading: false,
        isLoadingMore: false,
        error: null,
      };
    }

    case 'FETCH_ERROR':
      return {
        ...state,
        isLoading: false,
        isLoadingMore: false,
        error: action.error,
      };

    case 'SET_SAVING':
      return { ...state, isSaving: action.value };

    case 'SET_HISTORY_ERROR':
      return { ...state, historyError: action.error };

    case 'UPSERT_LOCAL': {
      const { customer, isNew, filterType } = action;
      const matchesFilter =
        filterType === 'all' ||
        (filterType === 'with-debt' && customer.totalDebt > 0) ||
        (filterType === 'paid' && customer.totalDebt <= 0);

      let nextCustomers: Customer[];
      if (isNew) {
        nextCustomers = matchesFilter ? [customer, ...state.customers] : state.customers;
      } else {
        const exists = state.customers.some((c) => c.customerId === customer.customerId);
        nextCustomers = exists
          ? state.customers.map((c) =>
              c.customerId === customer.customerId ? { ...c, ...customer } : c
            )
          : state.customers;
      }

      return {
        ...state,
        customers: nextCustomers,
        summary: isNew
          ? {
              ...state.summary,
              totalPaid: state.summary.totalPaid + 1,
            }
          : state.summary,
      };
    }

    case 'APPLY_PAYMENT_LOCAL': {
      const { customerId, amount, filterType } = action;
      const target = state.customers.find((c) => c.customerId === customerId);
      const prevDebt = target?.totalDebt ?? 0;
      const nextDebt = Math.max(0, prevDebt - amount);
      const becamePaid = prevDebt > 0 && nextDebt <= 0;

      const updatedCustomers = state.customers
        .map((c) => {
          if (c.customerId !== customerId) return c;
          const prevOverdue = c.overdueAmount ?? 0;
          // FIFO: payment reduces oldest overdue debt first
          const nextOverdue = Math.max(0, prevOverdue - amount);
          return {
            ...c,
            totalDebt: nextDebt,
            overdueAmount: nextOverdue,
            isOverdue: nextOverdue > 0,
            _count: c._count
              ? { ...c._count, payments: c._count.payments + 1 }
              : undefined,
          };
        })
        .filter((c) => {
          if (filterType === 'with-debt') return c.totalDebt > 0;
          if (filterType === 'paid') return c.totalDebt <= 0;
          return true;
        });

      return {
        ...state,
        customers: updatedCustomers,
        summary: {
          totalWithDebt: Math.max(0, state.summary.totalWithDebt - (becamePaid ? 1 : 0)),
          totalPaid: state.summary.totalPaid + (becamePaid ? 1 : 0),
          totalDebtSum: Math.max(0, state.summary.totalDebtSum - amount),
        },
      };
    }

    case 'REMOVE_LOCAL': {
      const target = state.customers.find((c) => c.customerId === action.customerId);
      const wasPaid = target ? target.totalDebt <= 0 : true;
      return {
        ...state,
        customers: state.customers.filter((c) => c.customerId !== action.customerId),
        summary: {
          totalWithDebt: Math.max(0, state.summary.totalWithDebt - (wasPaid ? 0 : 1)),
          totalPaid: Math.max(0, state.summary.totalPaid - (wasPaid ? 1 : 0)),
          totalDebtSum: Math.max(0, state.summary.totalDebtSum - (target?.totalDebt ?? 0)),
        },
      };
    }

    default:
      return state;
  }
}

const initialState: State = {
  customers: [],
  page: 1,
  hasMore: false,
  isLoading: true,
  isLoadingMore: false,
  isSaving: false,
  error: null,
  historyError: null,
  summary: {
    totalWithDebt: 0,
    totalPaid: 0,
    totalDebtSum: 0,
  },
};

export default function useCustomers() {
  const { data: session } = useSession();
  const tenantId = session?.user?.tenantId;

  const [state, dispatch] = useReducer(reducer, initialState);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<CustomerFilterType>('with-debt');
  const abortRef = useRef<AbortController | null>(null);

  const fetchPage = useCallback(
    async (page: number, append: boolean) => {
      if (!tenantId) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      dispatch({ type: 'FETCH_START', append });

      try {
        const res = await fetchCustomersPageApi(
          tenantId,
          {
            page,
            limit: CUSTOMERS_PAGE_SIZE,
            filter: filterType,
            search: searchQuery,
          },
          controller.signal
        );

        if (!controller.signal.aborted) {
          dispatch({
            type: 'FETCH_SUCCESS',
            items: res.items,
            page: res.page,
            hasMore: res.hasMore,
            summary: res.summary,
            append,
          });
        }
      } catch (err: unknown) {
        if (controller.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        dispatch({
          type: 'FETCH_ERROR',
          error:
            err instanceof Error
              ? err.message
              : 'No pudimos cargar tus clientes en este momento.',
        });
      }
    },
    [tenantId, filterType, searchQuery]
  );

  // Debounced fetch when searchQuery or filterType changes
  useEffect(() => {
    if (!tenantId) return;
    const delay = searchQuery.trim() ? 300 : 0;
    const timer = setTimeout(() => {
      void fetchPage(1, false);
    }, delay);

    return () => {
      clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [tenantId, searchQuery, filterType, fetchPage]);

  const loadCustomers = useCallback(() => {
    return fetchPage(1, false);
  }, [fetchPage]);

  const loadMoreCustomers = useCallback(() => {
    if (state.isLoading || state.isLoadingMore || !state.hasMore) return;
    return fetchPage(state.page + 1, true);
  }, [fetchPage, state.isLoading, state.isLoadingMore, state.hasMore, state.page]);

  const saveCustomer = useCallback(
    async (data: SaveCustomerDto, customerId?: string) => {
      if (!tenantId) return { success: false, error: 'Sesión no disponible.' };
      dispatch({ type: 'SET_SAVING', value: true });
      try {
        const saved = await saveCustomerApi(tenantId, data, customerId);
        dispatch({
          type: 'UPSERT_LOCAL',
          customer: saved,
          isNew: !customerId,
          filterType,
        });
        return { success: true, data: saved };
      } catch (err: unknown) {
        if (err instanceof CustomersApiError) {
          return {
            success: false,
            error: err.message,
            code: err.code,
            details: err.details,
          };
        }
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Error al guardar el cliente',
        };
      } finally {
        dispatch({ type: 'SET_SAVING', value: false });
      }
    },
    [tenantId, filterType]
  );

  const registerPayment = useCallback(
    async (customerId: string, data: RegisterPaymentDto) => {
      if (!tenantId) return { success: false, error: 'Sesión no disponible.' };
      dispatch({ type: 'SET_SAVING', value: true });
      try {
        const res = await registerPaymentApi(tenantId, customerId, data);
        dispatch({
          type: 'APPLY_PAYMENT_LOCAL',
          customerId,
          amount: Number(data.amount),
          filterType,
        });
        return { success: true, data: res };
      } catch (err: unknown) {
        if (err instanceof CustomersApiError) {
          return {
            success: false,
            error: err.message,
            code: err.code,
            details: err.details,
          };
        }
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Error al registrar el abono',
        };
      } finally {
        dispatch({ type: 'SET_SAVING', value: false });
      }
    },
    [tenantId, filterType]
  );

  const deleteCustomer = useCallback(
    async (customerId: string) => {
      if (!tenantId) return { success: false, error: 'Sesión no disponible.' };
      dispatch({ type: 'SET_SAVING', value: true });
      try {
        await deleteCustomerApi(tenantId, customerId);
        dispatch({ type: 'REMOVE_LOCAL', customerId });
        return { success: true };
      } catch (err: unknown) {
        if (err instanceof CustomersApiError) {
          return {
            success: false,
            error: err.message,
            code: err.code,
            details: err.details,
          };
        }
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Error al eliminar cliente',
        };
      } finally {
        dispatch({ type: 'SET_SAVING', value: false });
      }
    },
    [tenantId]
  );

  const getCustomerHistory = useCallback(
    async (customerId: string): Promise<CustomerHistoryData | null> => {
      if (!tenantId) return null;
      dispatch({ type: 'SET_HISTORY_ERROR', error: null });
      try {
        return await fetchCustomerHistoryApi(tenantId, customerId);
      } catch (err: unknown) {
        dispatch({
          type: 'SET_HISTORY_ERROR',
          error:
            err instanceof Error
              ? err.message
              : 'No pudimos cargar el historial del cliente.',
        });
        return null;
      }
    },
    [tenantId]
  );

  return {
    customers: state.customers,
    filteredCustomers: state.customers,
    isLoading: state.isLoading,
    isLoadingMore: state.isLoadingMore,
    hasMore: state.hasMore,
    isSaving: state.isSaving,
    error: state.error,
    historyError: state.historyError,
    searchQuery,
    setSearchQuery,
    filterType,
    setFilterType,
    totalWithDebt: state.summary.totalWithDebt,
    totalPaid: state.summary.totalPaid,
    totalDebtSum: state.summary.totalDebtSum,
    loadCustomers,
    loadMoreCustomers,
    saveCustomer,
    registerPayment,
    deleteCustomer,
    getCustomerHistory,
  };
}
