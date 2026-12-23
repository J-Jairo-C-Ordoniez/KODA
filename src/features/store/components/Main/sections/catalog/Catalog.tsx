'use client';

import { useEffect } from 'react';
import type {
  StoreCatalogResponse,
  StorefrontProfile,
  StoreHeroSlideItem,
  StoreProductCardItem,
} from '@/features/store/api/store.api';
import { useStoreCatalog } from '@/features/store/hooks/useStoreCatalog';
import { useStoreHeroSlides } from '@/features/store/hooks/useStoreHeroSlides';
import { formatAttributeLabel } from '@/features/store/utils/colorSwatch';
import { hasStoreNavigationContext } from '@/features/store/utils/storeFilters';
import FilterBar from '@/features/store/components/Main/sections/catalog/main/sections/FilterBar';
import ProductGrid from '@/features/store/components/Main/sections/catalog/main/sections/ProductGrid';
import ProductGridSkeleton from '@/features/store/components/Main/sections/catalog/main/ui/ProductGridSkeleton';
import StoreCategories from '@/features/store/components/Main/sections/catalog/main/sections/StoreCategories';
import StoreHero from '@/features/store/components/Main/sections/catalog/main/sections/StoreHero';
import StoreNewCollection from '@/features/store/components/Main/sections/catalog/main/sections/StoreNewCollection';

interface Props {
  tenant: StorefrontProfile;
  slug: string;
  initialCatalog?: StoreCatalogResponse;
  initialNewCollection?: StoreProductCardItem[];
  initialHeroSlides?: StoreHeroSlideItem[];
  initialSearchParamsKey?: string;
}

const GENDER_HEADING: Record<string, string> = {
  mujer: 'Colección Mujer',
  hombre: 'Colección Hombre',
};

export default function Catalog({tenant, slug, initialCatalog, initialNewCollection,initialHeroSlides,initialSearchParamsKey = '',}: Props) {
  const {
    products,
    total,
    page,
    totalPages,
    facets,
    filters,
    isLoading,
    error,
    hasFilters,
    applyFilters,
    toggleColor,
    toggleSize,
    clearFilters,
    refetch,
  } = useStoreCatalog(slug, initialCatalog, initialSearchParamsKey);

  const hasNavigationContext = hasStoreNavigationContext(filters);
  const { slides: fetchedHeroSlides, error: heroSlidesError } = useStoreHeroSlides(
    slug,
    !hasNavigationContext && initialHeroSlides === undefined
  );
  const heroSlides = initialHeroSlides ?? fetchedHeroSlides;

  useEffect(() => {
    if (heroSlidesError) {
      console.error('[Catalog] Error cargando slides del hero:', heroSlidesError);
    }
  }, [heroSlidesError]);

  const colorLabels = filters.colors.map((color) => formatAttributeLabel(color)).filter(Boolean);
  const sizeLabels = filters.sizes.map((size) => size.trim().toUpperCase()).filter(Boolean);
  const attributeParts = [
    ...colorLabels,
    sizeLabels.length === 1
      ? `Talla ${sizeLabels[0]}`
      : sizeLabels.length > 1
        ? `Tallas ${sizeLabels.join(', ')}`
        : '',
  ].filter(Boolean);

  const baseHeading = filters.category
    ? formatAttributeLabel(filters.category)
    : filters.gender
      ? (GENDER_HEADING[filters.gender] ?? tenant.businessName)
      : attributeParts.length > 0
        ? 'Resultados'
        : tenant.businessName;

  const contextHeading = filters.search
    ? `Resultados para "${filters.search}"`
    : [baseHeading, ...attributeParts].filter(Boolean).join(' · ');

  const filterLabel =
    filters.search ||
    [filters.category ? formatAttributeLabel(filters.category) : '', ...attributeParts]
      .filter(Boolean)
      .join(' · ') ||
    undefined;

  return (
    <div className="pb-20">
      {hasNavigationContext ? (
        <header className="mx-auto w-full max-w-6xl px-4 pt-8 pb-6 text-center sm:px-6 sm:pt-12 sm:pb-8">
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-primary sm:text-4xl">
            {contextHeading}
          </h1>
          {filters.search && (
            <p className="mt-2 text-sm text-foreground/65 sm:text-base">
              {total} {total === 1 ? 'resultado' : 'resultados'}
            </p>
          )}
        </header>
      ) : (
        <>
          <h1 className="sr-only">
            {tenant.businessName} — Encuentra tu estilo
          </h1>
          <StoreHero businessName={tenant.businessName} slides={heroSlides} />
          <StoreCategories
            slug={slug}
            categories={facets.categories}
            isLoading={isLoading}
          />
          <StoreNewCollection
            slug={slug}
            whatsApp={tenant.whatsApp}
            initialItems={initialNewCollection}
          />
        </>
      )}

      <section
        id="store-catalog"
        aria-label="Catálogo de productos"
        className={hasNavigationContext ? '' : 'scroll-mt-13 pt-10 sm:pt-14'}
      >
        <div id="store-catalog-trigger" aria-hidden="true" className="h-px w-full" />

        {!hasNavigationContext && (
          <header className="mx-auto w-full max-w-6xl px-4 pb-6 text-center sm:px-6 sm:pb-8">
            <h2 className="text-3xl font-bold leading-tight tracking-tight text-primary sm:text-4xl">
              Todo el catálogo
            </h2>
          </header>
        )}

        <FilterBar
          facets={facets}
          filters={filters}
          onApplyFilters={applyFilters}
          onToggleColor={toggleColor}
          onToggleSize={toggleSize}
        />

        {isLoading ? (
          <ProductGridSkeleton />
        ) : (
          <ProductGrid
            products={products}
            slug={slug}
            whatsApp={tenant.whatsApp}
            error={error}
            hasActiveFilter={hasFilters}
            hideCategory={Boolean(filters.category)}
            filterLabel={filterLabel}
            page={page}
            totalPages={totalPages}
            onPageChange={(nextPage) => {
              applyFilters({ page: nextPage }, false);
              const catalogEl = document.getElementById('store-catalog');
              if (catalogEl && !hasNavigationContext) {
                catalogEl.scrollIntoView({ behavior: 'smooth' });
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onClearFilters={clearFilters}
            onRetry={refetch}
          />
        )}
      </section>
    </div>
  );
}
