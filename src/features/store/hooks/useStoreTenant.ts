'use client';

import { useEffect, useState } from 'react';
import { storeApi, type StorefrontProfile } from '@/features/store/api/store.api';
import { useStorefrontStore } from '@/store/useStorefrontStore';

export function useStoreTenant(slug: string, initialTenant: StorefrontProfile | null = null) {
  const storeTenant = useStorefrontStore((s) => s.tenant);
  const hydrateTenant = useStorefrontStore((s) => s.hydrateTenant);

  const cachedTenant =
    initialTenant ?? (storeTenant && storeTenant.slug === slug ? storeTenant : null);

  const [tenant, setTenant] = useState<StorefrontProfile | null>(cachedTenant);
  const [isLoading, setIsLoading] = useState(!cachedTenant && Boolean(slug));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cachedTenant) {
      setTenant(cachedTenant);
      if (storeTenant?.slug !== cachedTenant.slug) {
        hydrateTenant(cachedTenant);
      }
      setIsLoading(false);
      return;
    }

    if (!slug) {
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    storeApi
      .getProfile(slug, controller.signal)
      .then((profile) => {
        setTenant(profile);
        hydrateTenant(profile);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'La tienda no existe');
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [slug, cachedTenant, storeTenant?.slug, hydrateTenant]);

  return { tenant, isLoading, error };
}
