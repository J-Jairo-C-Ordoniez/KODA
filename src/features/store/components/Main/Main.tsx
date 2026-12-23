'use client';

import { Suspense } from 'react';
import type {
  StoreCatalogResponse,
  StorefrontAboutData,
  StoreHeroSlideItem,
  StoreProductCardItem,
  StoreVariantDetail,
} from '@/features/store/api/store.api';
import { useStorefrontTenant } from '@/features/store/components/StorefrontContext';
import Catalog from '@/features/store/components/Main/sections/catalog/Catalog';
import About from '@/features/store/components/Main/sections/about/About';
import Product from '@/features/store/components/Main/sections/product/Product';

export type StoreView = 'catalog' | 'about' | 'product';

type MainProps =
  | {
      view: 'catalog';
      slug: string;
      initialCatalog?: StoreCatalogResponse;
      initialNewCollection?: StoreProductCardItem[];
      initialHeroSlides?: StoreHeroSlideItem[];
      initialSearchParamsKey?: string;
    }
  | {
      view: 'about';
      slug: string;
      initialAbout?: StorefrontAboutData | null;
    }
  | {
      view: 'product';
      slug: string;
      variantId: string;
      initialData?: StoreVariantDetail | null;
    };

export default function Main(props: MainProps) {
  const { view, slug } = props;
  const tenant = useStorefrontTenant();

  if (view === 'catalog') {
    return (
      <Suspense fallback={null}>
        <Catalog
          tenant={tenant}
          slug={slug}
          initialCatalog={props.initialCatalog}
          initialNewCollection={props.initialNewCollection}
          initialHeroSlides={props.initialHeroSlides}
          initialSearchParamsKey={props.initialSearchParamsKey}
        />
      </Suspense>
    );
  }

  if (view === 'product') {
    return (
      <Product
        tenant={tenant}
        slug={slug}
        variantId={props.variantId}
        initialData={props.initialData}
      />
    );
  }

  return <About tenant={tenant} slug={slug} about={props.initialAbout ?? null} />;
}
