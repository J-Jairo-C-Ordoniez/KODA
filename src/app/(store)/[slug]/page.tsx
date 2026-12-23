import { Metadata } from 'next';
import { NotFoundError } from '@/backend/utils/appError';
import storefrontService from '@/backend/aggregation/storefront/services/storefront.service';
import { StoreCatalog } from '@/features/store/components/Store';
import {
  hasStoreNavigationContext,
  parseFiltersFromSearchParams,
  toURLSearchParams,
} from '@/features/store/utils/storeFilters';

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
  const urlParams = toURLSearchParams(rawSearchParams);
  const initialSearchParamsKey = urlParams.toString();
  const filters = parseFiltersFromSearchParams(urlParams);
  const loadLandingSections = !hasStoreNavigationContext(filters);

  let initialData: Awaited<
    ReturnType<typeof storefrontService.getStorefrontCatalogForProfile>
  > | null = null;
  let initialNewCollection: Awaited<
    ReturnType<typeof storefrontService.getStorefrontCatalogForProfile>
  >['items'] | undefined;
  let initialHeroSlides: Awaited<
    ReturnType<typeof storefrontService.getStorefrontHeroSlides>
  > | undefined;

  try {
    const profile = await storefrontService.requireActiveStorefront(slug);
    const [catalog, newCollectionCatalog, heroSlides] = await Promise.all([
      storefrontService.getStorefrontCatalogForProfile(profile, {
        ...filters,
        includeFacets: true,
      }),
      loadLandingSections
        ? storefrontService.getStorefrontCatalogForProfile(profile, {
            sort: 'newest',
            recentDays: 30,
            limit: 12,
            includeFacets: false,
          })
        : Promise.resolve(undefined),
      loadLandingSections
        ? storefrontService.getStorefrontHeroSlides(profile.tenantId)
        : Promise.resolve(undefined),
    ]);

    initialData = catalog;
    initialNewCollection = newCollectionCatalog?.items;
    initialHeroSlides = heroSlides;
  } catch (error) {
    if (error instanceof NotFoundError) {
      return null;
    }
    throw error;
  }

  return (
    <StoreCatalog
      slug={slug}
      initialCatalog={initialData}
      initialNewCollection={initialNewCollection}
      initialHeroSlides={initialHeroSlides}
      initialSearchParamsKey={initialSearchParamsKey}
    />
  );
}
