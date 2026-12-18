'use client';

import type { StoreProductCardItem } from '@/features/store/api/store.api';
import ProductGrid from '@/features/store/components/main/sections/catalog/main/sections/ProductGrid';

interface Props {
  query: string;
  results: StoreProductCardItem[];
  slug: string;
  whatsApp?: string;
  error?: string | null;
  onClearSearch?: () => void;
}

export default function SearchResults({
  query,
  results,
  slug,
  whatsApp,
  error = null,
  onClearSearch,
}: Props) {
  return (
    <section aria-labelledby="search-results-heading" className="space-y-4">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between border-b border-primary/8 px-4 pb-3 sm:px-6">
        <h2
          id="search-results-heading"
          aria-live="polite"
          aria-atomic="true"
          className="text-sm font-semibold tracking-tight text-primary/70"
        >
          {results.length > 0
            ? `${results.length} resultado${results.length !== 1 ? 's' : ''} para "${query}"`
            : `Sin resultados para "${query}"`}
        </h2>
      </header>

      <ProductGrid
        products={results}
        slug={slug}
        whatsApp={whatsApp}
        error={error}
        hasActiveFilter
        filterLabel={query}
        onClearFilters={onClearSearch}
      />
    </section>
  );
}
