'use client';

import { useEffect, useReducer } from 'react';
import { storeApi, type StorefrontProfile } from '@/features/store/api/store.api';
import { useStorefrontStore } from '@/store/useStorefrontStore';

export function useStoreTenant(slug: string, initialTenant: StorefrontProfile | null = null) {
  const storeTenant = useStorefrontStore((s) => s.tenant);
  const hydrateTenant = useStorefrontStore((s) => s.hydrateTenant);

  const cachedTenant =
    initialTenant ?? (storeTenant && storeTenant.slug === slug ? storeTenant : null);

  const [state, dispatch] = useReducer(
    (
      current: { tenant: StorefrontProfile | null; isLoading: boolean; error: string | null },
      action:
        | { type: 'RESOLVE_CACHE'; tenant: StorefrontProfile }
        | { type: 'LOAD_START' }
        | { type: 'LOAD_SUCCESS'; tenant: StorefrontProfile }
        | { type: 'LOAD_ERROR'; error: string }
        | { type: 'NO_SLUG' }
    ) => {
      switch (action.type) {
        case 'RESOLVE_CACHE':
        case 'LOAD_SUCCESS':
          return { tenant: action.tenant, isLoading: false, error: null };
        case 'LOAD_START':
          return { ...current, isLoading: true, error: null };
        case 'LOAD_ERROR':
          return { tenant: null, isLoading: false, error: action.error };
        case 'NO_SLUG':
          return { ...current, isLoading: false };
        default:
          return current;
      }
    },
    { tenant: cachedTenant, isLoading: !cachedTenant && Boolean(slug), error: null }
  );

  useEffect(() => {
    if (cachedTenant) {
      dispatch({ type: 'RESOLVE_CACHE', tenant: cachedTenant });
      if (storeTenant?.slug !== cachedTenant.slug) {
        hydrateTenant(cachedTenant);
      }
      return;
    }

    if (!slug) {
      dispatch({ type: 'NO_SLUG' });
      return;
    }

    const controller = new AbortController();
    dispatch({ type: 'LOAD_START' });

    storeApi
      .getProfile(slug, controller.signal)
      .then((profile) => {
        if (controller.signal.aborted) return;
        dispatch({ type: 'LOAD_SUCCESS', tenant: profile });
        hydrateTenant(profile);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        dispatch({ type: 'LOAD_ERROR', error: err instanceof Error ? err.message : 'La tienda no existe' });
      });

    return () => controller.abort();
  }, [slug, cachedTenant, storeTenant?.slug, hydrateTenant]);

  return state;
}
