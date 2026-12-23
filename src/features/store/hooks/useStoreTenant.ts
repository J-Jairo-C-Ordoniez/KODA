'use client';

import { useEffect, useReducer } from 'react';
import { storeApi, type StorefrontProfile } from '@/features/store/api/store.api';
import { useStorefrontStore } from '@/store/useStorefrontStore';

const UNAVAILABLE_STORE_MESSAGE = 'La tienda solicitada no existe o no está disponible.';

interface TenantState {
  slug: string;
  tenant: StorefrontProfile | null;
  isLoading: boolean;
  error: string | null;
}

type TenantAction =
  | { type: 'RESOLVE_CACHE'; slug: string; tenant: StorefrontProfile }
  | { type: 'LOAD_START'; slug: string }
  | { type: 'LOAD_SUCCESS'; slug: string; tenant: StorefrontProfile }
  | { type: 'LOAD_ERROR'; slug: string; error: string }
  | { type: 'NO_SLUG'; slug: string };

export function useStoreTenant(slug: string, initialTenant?: StorefrontProfile | null) {
  const storeTenant = useStorefrontStore((s) => s.tenant);
  const hydrateTenant = useStorefrontStore((s) => s.hydrateTenant);

  const hasServerResult = initialTenant !== undefined;
  const serverTenant =
    hasServerResult && initialTenant && initialTenant.slug === slug ? initialTenant : null;
  const cachedTenant = hasServerResult
    ? serverTenant
    : storeTenant && storeTenant.slug === slug
      ? storeTenant
      : null;

  const [state, dispatch] = useReducer(
    (current: TenantState, action: TenantAction): TenantState => {
      switch (action.type) {
        case 'RESOLVE_CACHE':
        case 'LOAD_SUCCESS':
          return {
            slug: action.slug,
            tenant: action.tenant,
            isLoading: false,
            error: null,
          };
        case 'LOAD_START':
          return {
            slug: action.slug,
            tenant: null,
            isLoading: true,
            error: null,
          };
        case 'LOAD_ERROR':
          return {
            slug: action.slug,
            tenant: null,
            isLoading: false,
            error: action.error,
          };
        case 'NO_SLUG':
          return {
            slug: action.slug,
            tenant: null,
            isLoading: false,
            error: null,
          };
        default:
          return current;
      }
    },
    {
      slug,
      tenant: cachedTenant,
      isLoading: !hasServerResult && !cachedTenant && Boolean(slug),
      error: hasServerResult && !serverTenant ? UNAVAILABLE_STORE_MESSAGE : null,
    }
  );

  useEffect(() => {
    if (hasServerResult) {
      if (serverTenant) {
        dispatch({ type: 'RESOLVE_CACHE', slug, tenant: serverTenant });
        if (storeTenant?.slug !== serverTenant.slug) {
          hydrateTenant(serverTenant);
        }
      } else {
        dispatch({
          type: 'LOAD_ERROR',
          slug,
          error: UNAVAILABLE_STORE_MESSAGE,
        });
      }
      return;
    }

    if (cachedTenant) {
      dispatch({ type: 'RESOLVE_CACHE', slug, tenant: cachedTenant });
      if (storeTenant?.slug !== cachedTenant.slug) {
        hydrateTenant(cachedTenant);
      }
      return;
    }

    if (!slug) {
      dispatch({ type: 'NO_SLUG', slug });
      return;
    }

    const controller = new AbortController();
    dispatch({ type: 'LOAD_START', slug });

    storeApi
      .getProfile(slug, controller.signal)
      .then((profile) => {
        if (controller.signal.aborted) return;
        dispatch({ type: 'LOAD_SUCCESS', slug, tenant: profile });
        hydrateTenant(profile);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        dispatch({
          type: 'LOAD_ERROR',
          slug,
          error: err instanceof Error ? err.message : 'La tienda no existe',
        });
      });

    return () => controller.abort();
  }, [slug, hasServerResult, serverTenant, cachedTenant, storeTenant?.slug, hydrateTenant]);

  if (hasServerResult) {
    return {
      tenant: serverTenant,
      isLoading: false,
      error: serverTenant ? null : UNAVAILABLE_STORE_MESSAGE,
    };
  }

  if (cachedTenant) {
    return {
      tenant: cachedTenant,
      isLoading: false,
      error: null,
    };
  }

  const isCurrentSlug = state.slug === slug;
  const resolvedTenant = isCurrentSlug && state.tenant?.slug === slug ? state.tenant : null;

  return {
    tenant: resolvedTenant,
    isLoading: isCurrentSlug ? state.isLoading : Boolean(slug),
    error: isCurrentSlug ? state.error : null,
  };
}
