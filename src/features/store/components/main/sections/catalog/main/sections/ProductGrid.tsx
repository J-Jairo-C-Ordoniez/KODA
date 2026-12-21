'use client';

import type { StoreProductCardItem } from '@/features/store/api/store.api';
import ProductGridEmpty from '@/features/store/components/main/sections/catalog/main/ui/ProductGridEmpty';
import ProductGridError from '@/features/store/components/main/sections/catalog/main/ui/ProductGridError';
import ProductGridResults from '@/features/store/components/main/sections/catalog/main/ui/ProductGridResults';

interface Props {
  products: StoreProductCardItem[];
  slug: string;
  whatsApp?: string;
  error: string | null;
  hasActiveFilter?: boolean;
  hideCategory?: boolean;
  filterLabel?: string;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  onClearFilters?: () => void;
  onRetry?: () => void;
}

export default function ProductGrid({
  products,
  slug,
  whatsApp,
  error,
  hasActiveFilter,
  hideCategory = false,
  filterLabel,
  page,
  totalPages,
  onPageChange,
  onClearFilters,
  onRetry,
}: Props) {
  if (error) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <ProductGridError message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <ProductGridEmpty
          hasActiveFilter={hasActiveFilter}
          filterLabel={filterLabel}
          onClearFilters={onClearFilters}
        />
      </div>
    );
  }

  return (
    <ProductGridResults
      products={products}
      slug={slug}
      whatsApp={whatsApp}
      hideCategory={hideCategory}
      page={page}
      totalPages={totalPages}
      onPageChange={onPageChange}
    />
  );
}
