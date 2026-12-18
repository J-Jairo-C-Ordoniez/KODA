'use client';

import { useEffect, useState } from 'react';
import { storeApi, type StorefrontProfile } from '@/features/store/api/store.api';
import { useStorefrontStore } from '@/store/useStorefrontStore';

export function useStoreTenant(slug: string, initialTenant: StorefrontProfile | null = null) {
  const hydrateTenant = useStorefrontStore((s) => s.hydrateTenant);
  const [tenant, setTenant] = useState<StorefrontProfile | null>(initialTenant);
  const [isLoading, setIsLoading] = useState(!initialTenant);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialTenant) {
      setTenant(initialTenant);
      hydrateTenant(initialTenant);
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
  }, [slug, initialTenant, hydrateTenant]);

  return { tenant, isLoading, error };
}
