'use client';

import { useEffect, useState } from 'react';
import { storeApi, type StorefrontProfile } from '@/features/store/api/store.api';
import { useStorefrontStore } from '@/store/useStorefrontStore';

export function useStoreInfo(slug?: string) {
  const storeTenant = useStorefrontStore((s) => s.tenant);
  const hydrateTenant = useStorefrontStore((s) => s.hydrateTenant);

  const [info, setInfo] = useState<StorefrontProfile | null>(
    storeTenant && (!slug || storeTenant.slug === slug) ? storeTenant : null
  );
  const [isLoading, setIsLoading] = useState(!info && Boolean(slug));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) {
      setIsLoading(false);
      return;
    }

    if (storeTenant && storeTenant.slug === slug) {
      setInfo(storeTenant);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    storeApi
      .getProfile(slug, controller.signal)
      .then((profile) => {
        setInfo(profile);
        hydrateTenant(profile);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Error al obtener la información de la tienda');
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [slug, storeTenant, hydrateTenant]);

  return { info, isLoading, error };
}
