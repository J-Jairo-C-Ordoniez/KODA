'use client';

import { useEffect, useReducer } from 'react';
import { storeApi, type StoreHeroSlideItem } from '@/features/store/api/store.api';

export function useStoreHeroSlides(slug: string, enabled = true) {
  const [state, dispatch] = useReducer(
    (
      current: { slides: StoreHeroSlideItem[]; isLoading: boolean; error: string | null },
      action:
        | { type: 'LOAD_START' }
        | { type: 'LOAD_SUCCESS'; slides: StoreHeroSlideItem[] }
        | { type: 'LOAD_ERROR'; error: string }
        | { type: 'DISABLED' }
    ) => {
      switch (action.type) {
        case 'LOAD_START':
          return { ...current, isLoading: true, error: null };
        case 'LOAD_SUCCESS':
          return { slides: action.slides, isLoading: false, error: null };
        case 'LOAD_ERROR':
          return { slides: [], isLoading: false, error: action.error };
        case 'DISABLED':
          return { ...current, isLoading: false };
        default:
          return current;
      }
    },
    { slides: [], isLoading: enabled && Boolean(slug), error: null }
  );

  useEffect(() => {
    if (!enabled || !slug) {
      dispatch({ type: 'DISABLED' });
      return;
    }

    const controller = new AbortController();
    dispatch({ type: 'LOAD_START' });

    storeApi
      .getHeroSlides(slug, controller.signal)
      .then((slides) => {
        if (!controller.signal.aborted) dispatch({ type: 'LOAD_SUCCESS', slides });
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        dispatch({
          type: 'LOAD_ERROR',
          error: err instanceof Error ? err.message : 'No pudimos cargar los banners.',
        });
      })

    return () => controller.abort();
  }, [slug, enabled]);

  return state;
}
