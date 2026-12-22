'use client';

import { useEffect, useReducer } from 'react';
import {
  storeApi,
  type StoreVariantDetail,
  type StoreVariantSibling,
} from '@/features/store/api/store.api';

function resolveInitialVariant(
  res: StoreVariantDetail | null | undefined
): StoreVariantSibling | null {
  if (!res) return null;
  return (
    res.product.variants.find((v) => v.variantId === res.variantId) ?? {
      variantId: res.variantId,
      name: res.name,
      sku: res.sku,
      color: res.color,
      size: res.size,
      price: res.price,
      stock: res.stock,
      images: res.images,
    }
  );
}

export function useProductDetail(
  slug: string,
  variantId: string,
  initialData?: StoreVariantDetail | null
) {
  const hasServerData = initialData !== undefined;
  const [state, dispatch] = useReducer(
    (
      current: {
        data: StoreVariantDetail | null;
        selectedVariant: StoreVariantSibling | null;
        isLoading: boolean;
        error: string | null;
      },
      action:
        | { type: 'RESOLVE_SERVER'; data: StoreVariantDetail | null }
        | { type: 'LOAD_START' }
        | { type: 'LOAD_SUCCESS'; data: StoreVariantDetail }
        | { type: 'LOAD_ERROR'; error: string }
        | { type: 'SELECT_VARIANT'; variant: StoreVariantSibling | null }
        | { type: 'NO_PRODUCT' }
    ) => {
      switch (action.type) {
        case 'RESOLVE_SERVER':
          return {
            data: action.data,
            selectedVariant: resolveInitialVariant(action.data),
            isLoading: false,
            error: action.data ? null : 'Prenda no disponible',
          };
        case 'LOAD_START':
          return { ...current, isLoading: true, error: null };
        case 'LOAD_SUCCESS':
          return {
            data: action.data,
            selectedVariant: resolveInitialVariant(action.data),
            isLoading: false,
            error: null,
          };
        case 'LOAD_ERROR':
          return { data: null, selectedVariant: null, isLoading: false, error: action.error };
        case 'SELECT_VARIANT':
          return { ...current, selectedVariant: action.variant };
        case 'NO_PRODUCT':
          return { ...current, isLoading: false };
        default:
          return current;
      }
    },
    {
      data: initialData ?? null,
      selectedVariant: resolveInitialVariant(initialData),
      isLoading: !hasServerData,
      error: hasServerData && !initialData ? 'Prenda no disponible' : null,
    }
  );

  useEffect(() => {
    if (initialData !== undefined) {
      dispatch({ type: 'RESOLVE_SERVER', data: initialData });
      return;
    }

    if (!slug || !variantId) {
      dispatch({ type: 'NO_PRODUCT' });
      return;
    }

    const controller = new AbortController();
    dispatch({ type: 'LOAD_START' });

    storeApi
      .getVariantDetail(slug, variantId, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) dispatch({ type: 'LOAD_SUCCESS', data: res });
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        dispatch({ type: 'LOAD_ERROR', error: err instanceof Error ? err.message : 'Prenda no encontrada' });
      });

    return () => controller.abort();
  }, [slug, variantId, initialData]);

  return {
    ...state,
    setSelectedVariant: (variant: StoreVariantSibling | null) =>
      dispatch({ type: 'SELECT_VARIANT', variant }),
  };
}
