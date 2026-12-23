'use client';

import { Suspense } from 'react';
import { useStorefrontTenant } from '@/features/store/components/StorefrontContext';
import Catalog from '@/features/store/components/Main/sections/catalog/Catalog';
import About from '@/features/store/components/Main/sections/about/About';
import Product from '@/features/store/components/Main/sections/product/Product';

export type StoreView = 'catalog' | 'about' | 'product';

type MainProps =
  | {
      view: 'catalog';
      slug: string;
    }
  | {
      view: 'about';
      slug: string;
    }
  | {
      view: 'product';
      slug: string;
      variantId: string;
    };

export default function Main(props: MainProps) {
  const { view, slug } = props;
  const tenant = useStorefrontTenant();

  if (view === 'catalog') {
    return (
      <Suspense fallback={null}>
        <Catalog tenant={tenant} slug={slug} />
      </Suspense>
    );
  }

  if (view === 'product') {
    return <Product tenant={tenant} slug={slug} variantId={props.variantId} />;
  }

  return <About tenant={tenant} slug={slug} />;
}
