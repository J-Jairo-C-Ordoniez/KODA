'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { storeApi, type StoreCatalogResponse } from '@/features/store/api/store.api';
import {
  buildUrlParamsFromFilters,
  countActiveStoreFilters,
  parseFiltersFromSearchParams,
  type NormalizedStoreFilters,
} from '@/features/store/utils/storeFilters';
import { useStorefrontStore } from '@/store/useStorefrontStore';

export { buildUrlParamsFromFilters, parseFiltersFromSearchParams };

export function useStoreCatalog(
  slug: string,
  initialCatalog?: StoreCatalogResponse,
  initialSearchParamsKey = ''
) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const activeSlug = useStorefrontStore((s) => s.activeSlug);
  const items = useStorefrontStore((s) => s.items);
  const total = useStorefrontStore((s) => s.total);
  const page = useStorefrontStore((s) => s.page);
  const totalPages = useStorefrontStore((s) => s.totalPages);
  const facets = useStorefrontStore((s) => s.facets);
  const isLoading = useStorefrontStore((s) => s.isCatalogLoading);
  const hasLoaded = useStorefrontStore((s) => s.hasLoadedCatalog);
  const error = useStorefrontStore((s) => s.catalogError);
  const lastHydratedCatalog = useStorefrontStore((s) => s.lastHydratedCatalog);
  const hydrateCatalog = useStorefrontStore((s) => s.hydrateCatalog);
  const beginCatalogRequest = useStorefrontStore((s) => s.beginCatalogRequest);
  const resolveCatalogRequest = useStorefrontStore((s) => s.resolveCatalogRequest);
  const rejectCatalogRequest = useStorefrontStore((s) => s.rejectCatalogRequest);

  const lastFetchedKeyRef = useRef<string | null>(null);
  const searchParamsKey = searchParams.toString();

  const urlFilters = useMemo(
    () => parseFiltersFromSearchParams(new URLSearchParams(searchParamsKey)),
    [searchParamsKey]
  );

  const requestCatalog = useCallback(
    async (filters: NormalizedStoreFilters, signal?: AbortSignal) => {
      const requestId = beginCatalogRequest(slug);
      try {
        const catalog = await storeApi.getCatalog(
          slug,
          { ...filters, includeFacets: true },
          signal
        );
        if (!signal?.aborted) resolveCatalogRequest(requestId, catalog);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          rejectCatalogRequest(requestId, null);
          return;
        }
        rejectCatalogRequest(
          requestId,
          error instanceof Error ? error.message : 'No pudimos cargar el catálogo en este momento.'
        );
      }
    },
    [slug, beginCatalogRequest, resolveCatalogRequest, rejectCatalogRequest]
  );

  useEffect(() => {
    if (!slug) return;

    const requestKey = `${slug}::${searchParamsKey}`;
    const hasFreshServerSnapshot =
      Boolean(initialCatalog) &&
      searchParamsKey === initialSearchParamsKey &&
      (lastFetchedKeyRef.current === null || lastHydratedCatalog !== initialCatalog);

    if (hasFreshServerSnapshot && initialCatalog) {
      lastFetchedKeyRef.current = requestKey;
      hydrateCatalog(slug, initialCatalog);
      return;
    }

    if (lastFetchedKeyRef.current === requestKey) {
      return;
    }

    const previousKey = lastFetchedKeyRef.current;
    lastFetchedKeyRef.current = requestKey;

    const controller = new AbortController();
    let completed = false;

    requestCatalog(urlFilters, controller.signal).then(() => {
      if (!controller.signal.aborted) {
        completed = true;
      }
    });

    return () => {
      if (!completed) {
        lastFetchedKeyRef.current = previousKey;
        controller.abort();
      }
    };
  }, [
    slug,
    searchParamsKey,
    urlFilters,
    initialCatalog,
    initialSearchParamsKey,
    lastHydratedCatalog,
    hydrateCatalog,
    requestCatalog,
  ]);

  const applyFilters = useCallback(
    (patch: Partial<NormalizedStoreFilters>, resetPage = true) => {
      const next: NormalizedStoreFilters = {
        ...urlFilters,
        ...patch,
        page: resetPage ? 1 : (patch.page ?? urlFilters.page),
      };
      const params = buildUrlParamsFromFilters(next);
      const qs = params.toString();
      const nextUrl = qs ? `${pathname}?${qs}` : pathname;
      router.push(nextUrl);
    },
    [urlFilters, pathname, router]
  );

  const toggleColor = useCallback(
    (color: string) => {
      const normalized = color.toLowerCase();
      const exists = urlFilters.colors.some((c) => c.toLowerCase() === normalized);
      const nextColors = exists
        ? urlFilters.colors.filter((c) => c.toLowerCase() !== normalized)
        : [...urlFilters.colors, color];
      applyFilters({ colors: nextColors });
    },
    [urlFilters.colors, applyFilters]
  );

  const toggleSize = useCallback(
    (size: string) => {
      const normalized = size.toUpperCase();
      const exists = urlFilters.sizes.some((s) => s.toUpperCase() === normalized);
      const nextSizes = exists
        ? urlFilters.sizes.filter((s) => s.toUpperCase() !== normalized)
        : [...urlFilters.sizes, size];
      applyFilters({ sizes: nextSizes });
    },
    [urlFilters.sizes, applyFilters]
  );

  const clearFilters = useCallback(() => {
    router.push(pathname);
  }, [pathname, router]);

  const activeFilterCount = useMemo(() => countActiveStoreFilters(urlFilters), [urlFilters]);
  const useInitialSnapshot =
    Boolean(initialCatalog) &&
    searchParamsKey === initialSearchParamsKey &&
    (!hasLoaded || activeSlug !== slug || lastHydratedCatalog !== initialCatalog);

  return {
    products: useInitialSnapshot ? initialCatalog!.items : items,
    total: useInitialSnapshot ? initialCatalog!.total : total,
    page: useInitialSnapshot ? initialCatalog!.page : page,
    totalPages: useInitialSnapshot ? initialCatalog!.totalPages : totalPages,
    facets: useInitialSnapshot ? initialCatalog!.facets : facets,
    filters: urlFilters,
    isLoading: useInitialSnapshot ? false : isLoading,
    hasLoaded: useInitialSnapshot ? true : hasLoaded,
    error: useInitialSnapshot ? null : error,
    activeFilterCount,
    hasFilters: activeFilterCount > 0,
    applyFilters,
    toggleColor,
    toggleSize,
    clearFilters,
    refetch: () => requestCatalog(urlFilters),
  };
}
