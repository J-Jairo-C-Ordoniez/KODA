'use client';

import { useEffect, useState } from 'react';
import { storeApi, type StoreHeroSlideItem } from '@/features/store/api/store.api';

export function useStoreHeroSlides(slug: string, enabled = true) {
  const [slides, setSlides] = useState<StoreHeroSlideItem[]>([]);
  const [isLoading, setIsLoading] = useState(enabled && Boolean(slug));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !slug) {
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    storeApi
      .getHeroSlides(slug, controller.signal)
      .then((res) => setSlides(res))
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'No pudimos cargar los banners.');
        setSlides([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [slug, enabled]);

  return { slides, isLoading, error };
}
