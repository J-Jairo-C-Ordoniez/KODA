'use client';

import type { StorefrontProfile } from '@/features/store/api/store.api';
import { useStoreSearch } from '@/features/store/hooks/useStoreSearch';
import Loader from '@/shared/components/Loader';

import SearchBar from '@/features/store/components/main/sections/search/ui/SearchBar';
import SearchPopular from '@/features/store/components/main/sections/search/ui/SearchPopular';
import SearchResults from '@/features/store/components/main/sections/search/ui/SearchResults';

interface Props {
  tenant: StorefrontProfile;
  slug: string;
}

export default function SearchView({ tenant, slug }: Props) {
  const { query, setQuery, results, popular, isLoading, error, hasSearched, clearSearch } =
    useStoreSearch(slug);

  return (
    <div aria-label="Búsqueda en el catálogo de la tienda" className="w-full py-10 pb-24 sm:py-14">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <SearchBar query={query} onChange={setQuery} onClear={clearSearch} />
      </div>

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          aria-label="Buscando coincidencias"
          className="flex flex-col items-center justify-center py-20 gap-4"
        >
          <Loader />
        </div>
      )}

      {!isLoading && hasSearched && (
        <SearchResults
          query={query}
          results={results}
          slug={slug}
          whatsApp={tenant.whatsApp}
          error={error}
          onClearSearch={clearSearch}
        />
      )}

      {!isLoading && !hasSearched && (
        <SearchPopular products={popular} slug={slug} whatsApp={tenant.whatsApp} />
      )}
    </div>
  );
}
