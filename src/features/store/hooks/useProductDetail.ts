'use client';

import { useEffect, useState } from 'react';
import {
  storeApi,
  type StoreVariantDetail,
  type StoreVariantSibling,
} from '@/features/store/api/store.api';

export function useProductDetail(slug: string, variantId: string) {
  const [data, setData] = useState<StoreVariantDetail | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<StoreVariantSibling | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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
        const initialSibling =
          res.product.variants.find((v) => v.variantId === res.variantId) ?? {
            variantId: res.variantId,
            name: res.name,
            sku: res.sku,
            color: res.color,
            size: res.size,
            price: res.price,
            stock: res.stock,
            images: res.images,
          };
        setSelectedVariant(initialSibling);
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
  }, [slug, variantId]);

  return {
    data,
    selectedVariant,
    setSelectedVariant,
    isLoading,
    error,
  };
}
