'use client';

import { useEffect, useState } from 'react';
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
  const [data, setData] = useState<StoreVariantDetail | null>(initialData ?? null);
  const [selectedVariant, setSelectedVariant] = useState<StoreVariantSibling | null>(() =>
    resolveInitialVariant(initialData)
  );
  const [isLoading, setIsLoading] = useState(!hasServerData);
  const [error, setError] = useState<string | null>(
    hasServerData && !initialData ? 'Prenda no disponible' : null
  );

  useEffect(() => {
    if (initialData !== undefined) {
      setData(initialData);
      setSelectedVariant(resolveInitialVariant(initialData));
      setError(initialData ? null : 'Prenda no disponible');
      setIsLoading(false);
      return;
    }

    if (!slug || !variantId) {
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    storeApi
      .getVariantDetail(slug, variantId, controller.signal)
      .then((res) => {
        setData(res);
        setSelectedVariant(resolveInitialVariant(res));
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Prenda no encontrada');
        setData(null);
        setSelectedVariant(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [slug, variantId, initialData]);

  return {
    data,
    selectedVariant,
    setSelectedVariant,
    isLoading,
    error,
  };
}
