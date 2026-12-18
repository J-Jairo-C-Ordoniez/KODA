'use client';

import { useEffect, useState } from 'react';
import { storeApi, type StoreProductCardItem } from '@/features/store/api/store.api';

export function useStoreSearch(slug: string) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<StoreProductCardItem[]>([]);
  const [popular, setPopular] = useState<StoreProductCardItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();

    storeApi
      .getCatalog(slug, { limit: 6, sort: 'popular' }, controller.signal)
      .then((res) => setPopular(res.items))
      .catch(() => {});

    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setHasSearched(false);
      setError(null);
      setIsLoading(false);
      return;
    }

    if (!slug) return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setIsLoading(true);
      setError(null);

      storeApi
        .getCatalog(slug, { search: trimmed, limit: 18 }, controller.signal)
        .then((res) => {
          setResults(res.items);
          setHasSearched(true);
        })
        .catch((err) => {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setError(err instanceof Error ? err.message : 'Error al buscar prendas');
          setResults([]);
          setHasSearched(true);
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false);
        });
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, slug]);

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setHasSearched(false);
    setError(null);
  };

  return {
    query,
    setQuery,
    results,
    popular,
    isLoading,
    error,
    hasSearched,
    clearSearch,
  };
}
