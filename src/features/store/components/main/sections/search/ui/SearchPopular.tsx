'use client';

import type { StoreProductCardItem } from '@/features/store/api/store.api';
import ProductGrid from '@/features/store/components/main/sections/catalog/main/sections/ProductGrid';

interface Props {
  products: StoreProductCardItem[];
  slug: string;
  whatsApp?: string;
}

export default function SearchPopular({ products, slug, whatsApp }: Props) {
  if (!products || products.length === 0) return null;

  return (
    <section aria-labelledby="popular-heading" className="space-y-4 pt-2">
      <header className="mx-auto w-full max-w-6xl border-b border-primary/8 px-4 pb-3 sm:px-6">
        <h2 id="popular-heading" className="text-sm font-semibold tracking-tight text-primary/70">
          Recomendados de la tienda
        </h2>
      </header>

      <ProductGrid
        products={products}
        slug={slug}
        whatsApp={whatsApp}
        error={null}
      />
    </section>
  );
}
