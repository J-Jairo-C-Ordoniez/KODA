import Main from '@/features/store/components/Main/Main';

interface StoreSlugProps {
  slug: string;
}

interface StoreProductProps {
  slug: string;
  variantId: string;
}

export function StoreCatalog({ slug }: StoreSlugProps) {
  return <Main view="catalog" slug={slug} />;
}

export function StoreAbout({ slug }: StoreSlugProps) {
  return <Main view="about" slug={slug} />;
}

export function StoreProduct({ slug, variantId }: StoreProductProps) {
  return <Main view="product" slug={slug} variantId={variantId} />;
}
