'use client';

import { Suspense } from 'react';
import { useStoreTenant } from '@/features/store/hooks/useStoreTenant';
import Catalog from '@/features/store/components/Main/sections/catalog/Catalog';
import About from '@/features/store/components/Main/sections/about/About';
import Product from '@/features/store/components/Main/sections/product/Product';
import Loader from '@/shared/components/Loader';
import Error from '@/shared/components/Error';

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
  const { tenant, isLoading, error } = useStoreTenant(slug);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-40">
        <Loader />
      </div>
    );
  }

  if (error || !tenant) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24">
        <Error message={error || 'La tienda solicitada no existe o no está disponible.'} />
      </div>
    );
  }

  if (view === 'catalog') {
    return (
      <Suspense
        fallback={
          <div className="flex flex-col items-center justify-center py-40">
            <Loader />
          </div>
        }
      >
        <Catalog tenant={tenant} slug={slug} />
      </Suspense>
    );
  }

  if (view === 'product') {
    return <Product tenant={tenant} slug={slug} variantId={props.variantId} />;
  }

  return <About tenant={tenant} slug={slug} />;
}
