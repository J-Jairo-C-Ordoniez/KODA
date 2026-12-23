import Main from '@/features/store/components/Main/Main';
import type {
  StoreCatalogResponse,
  StorefrontAboutData,
  StoreHeroSlideItem,
  StoreProductCardItem,
  StoreVariantDetail,
} from '@/features/store/api/store.api';

interface StoreCatalogProps {
  slug: string;
  initialCatalog?: StoreCatalogResponse;
  initialNewCollection?: StoreProductCardItem[];
  initialHeroSlides?: StoreHeroSlideItem[];
  initialSearchParamsKey?: string;
}

interface StoreSlugProps {
  slug: string;
  initialAbout?: StorefrontAboutData | null;
}

interface StoreProductProps {
  slug: string;
  variantId: string;
  initialData?: StoreVariantDetail | null;
}

export function StoreCatalog({
  slug,
  initialCatalog,
  initialNewCollection,
  initialHeroSlides,
  initialSearchParamsKey,
}: StoreCatalogProps) {
  return (
    <Main
      view="catalog"
      slug={slug}
      initialCatalog={initialCatalog}
      initialNewCollection={initialNewCollection}
      initialHeroSlides={initialHeroSlides}
      initialSearchParamsKey={initialSearchParamsKey}
    />
  );
}

export function StoreAbout({ slug, initialAbout }: StoreSlugProps) {
  return <Main view="about" slug={slug} initialAbout={initialAbout} />;
}

export function StoreProduct({ slug, variantId, initialData }: StoreProductProps) {
  return <Main view="product" slug={slug} variantId={variantId} initialData={initialData} />;
}
