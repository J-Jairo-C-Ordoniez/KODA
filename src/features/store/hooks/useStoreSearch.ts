'use client';

import { useCallback, useEffect, useReducer } from 'react';
import { storeApi, type StoreProductCardItem } from '@/features/store/api/store.api';

interface State {
  query: string;
  results: StoreProductCardItem[];
  total: number;
  isLoading: boolean;
  error: string | null;
}

type Action =
  | { type: 'SET_QUERY'; query: string }
  | { type: 'SEARCH_START' }
  | { type: 'SEARCH_SUCCESS'; results: StoreProductCardItem[]; total: number }
  | { type: 'SEARCH_ERROR'; error: string }
  | { type: 'RESET' };

const initialState: State = {
  query: '',
  results: [],
  total: 0,
  isLoading: false,
  error: null,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_QUERY':
      return {
        ...state,
        query: action.query,
        results: [],
        total: 0,
        error: null,
        isLoading: Boolean(action.query.trim()),
      };
    case 'SEARCH_START':
      return { ...state, isLoading: true, error: null };
    case 'SEARCH_SUCCESS':
      return {
        ...state,
        results: action.results,
        total: action.total,
        isLoading: false,
        error: null,
      };
    case 'SEARCH_ERROR':
      return { ...state, results: [], total: 0, isLoading: false, error: action.error };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export function useStoreSearch(slug: string, isOpen: boolean, limit = 4) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const query = state.query.trim();
    if (!isOpen || !query || !slug) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      dispatch({ type: 'SEARCH_START' });
      storeApi
        .getCatalog(slug, { search: query, limit, includeFacets: false }, controller.signal)
        .then((response) => {
          if (controller.signal.aborted) return;
          dispatch({ type: 'SEARCH_SUCCESS', results: response.items, total: response.total });
        })
        .catch((error) => {
          if (error instanceof DOMException && error.name === 'AbortError') return;
          dispatch({
            type: 'SEARCH_ERROR',
            error: error instanceof Error ? error.message : 'No pudimos buscar prendas.',
          });
        });
    }, 240);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [isOpen, limit, slug, state.query]);

  const setQuery = useCallback((query: string) => dispatch({ type: 'SET_QUERY', query }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  return {
    ...state,
    setQuery,
    reset,
  };
}
