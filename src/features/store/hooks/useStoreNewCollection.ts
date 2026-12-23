'use client';

import { useCallback, useEffect } from 'react';
import { storeApi, type StoreProductCardItem } from '@/features/store/api/store.api';
import { useStorefrontStore } from '@/store/useStorefrontStore';

export function useStoreNewCollection(
  slug: string,
  initialItems?: StoreProductCardItem[]
) {
  const items = useStorefrontStore((state) => state.newCollectionItems);
  const collectionSlug = useStorefrontStore((state) => state.newCollectionSlug);
  const isLoading = useStorefrontStore((state) => state.isNewCollectionLoading);
  const hasLoaded = useStorefrontStore((state) => state.hasLoadedNewCollection);
  const error = useStorefrontStore((state) => state.newCollectionError);
  const lastHydrated = useStorefrontStore((state) => state.lastHydratedNewCollection);
  const hydrate = useStorefrontStore((state) => state.hydrateNewCollection);
  const beginRequest = useStorefrontStore((state) => state.beginNewCollectionRequest);
  const resolveRequest = useStorefrontStore((state) => state.resolveNewCollectionRequest);
  const rejectRequest = useStorefrontStore((state) => state.rejectNewCollectionRequest);

  const requestCollection = useCallback(
    async (signal?: AbortSignal) => {
      beginRequest(slug);
      try {
        const response = await storeApi.getCatalog(
          slug,
          { sort: 'newest', recentDays: 30, limit: 12, includeFacets: false },
          signal
        );
        if (!signal?.aborted) resolveRequest(slug, response.items);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message =
          err instanceof Error
            ? err.message
            : 'No pudimos cargar la nueva colección en este momento.';
        console.error('[useStoreNewCollection] Error cargando nueva colección:', err);
        rejectRequest(slug, message);
      }
    },
    [slug, beginRequest, resolveRequest, rejectRequest]
  );

  const useInitialSnapshot =
    initialItems !== undefined &&
    (!hasLoaded || collectionSlug !== slug || lastHydrated !== initialItems);

  useEffect(() => {
    if (!slug) return;

    if (initialItems !== undefined) {
      if (useInitialSnapshot) hydrate(slug, initialItems);
      return;
    }

    if (hasLoaded && collectionSlug === slug) return;

    const controller = new AbortController();
    requestCollection(controller.signal);
    return () => controller.abort();
  }, [
    slug,
    initialItems,
    hasLoaded,
    collectionSlug,
    useInitialSnapshot,
    hydrate,
    requestCollection,
  ]);

  return {
    items: useInitialSnapshot ? initialItems! : items,
    isLoading: useInitialSnapshot ? false : isLoading,
    hasLoaded: useInitialSnapshot || hasLoaded,
    error: useInitialSnapshot ? null : error,
    useInitialSnapshot,
    refetch: () => requestCollection(),
  };
}
