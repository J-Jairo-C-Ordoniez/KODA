import { Suspense } from 'react';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import storefrontService from '@/backend/aggregation/storefront/services/storefront.service';
import Catalog from '@/features/store/components/main/sections/catalog/Catalog';
import {
  parseFiltersFromSearchParams,
  toURLSearchParams,
} from '@/features/store/utils/storeFilters';
import Loader from '@/shared/components/Loader';

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tenant = await storefrontService.getStorefrontProfile(slug);

  if (!tenant) {
    return { title: 'Tienda no disponible' };
  }

  return {
    title: tenant.businessName,
    description: tenant.description || `Explora las prendas de ${tenant.businessName}.`,
  };
}

export default async function StorePage({ params, searchParams }: Props) {
  const [{ slug }, rawSearchParams] = await Promise.all([params, searchParams]);
  const tenant = await storefrontService.getStorefrontProfile(slug);

  if (!tenant) {
    redirect('/');
  }

  const urlParams = toURLSearchParams(rawSearchParams);
  const initialSearchParamsKey = urlParams.toString();
  const initialFilters = parseFiltersFromSearchParams(urlParams);
  const hasNavigationContext = Boolean(
    initialFilters.search || initialFilters.category || initialFilters.gender
  );

  const initialCatalog = await storefrontService.getStorefrontCatalogForProfile(tenant, {
    ...initialFilters,
    includeFacets: true,
  });

  const initialNewCollection = hasNavigationContext
    ? undefined
    : (
        await storefrontService.getStorefrontCatalogForProfile(tenant, {
          sort: 'newest',
          recentDays: 30,
          limit: 12,
          includeFacets: false,
        })
      ).items;

  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center py-40">
          <Loader />
        </div>
      }
    >
      <Catalog
        tenant={tenant}
        slug={slug}
        initialCatalog={initialCatalog}
        initialNewCollection={initialNewCollection}
        initialSearchParamsKey={initialSearchParamsKey}
      />
    </Suspense>
  );
}
