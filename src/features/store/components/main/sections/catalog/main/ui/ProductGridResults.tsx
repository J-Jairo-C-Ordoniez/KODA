'use client';

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import type { StoreProductCardItem } from '@/features/store/api/store.api';
import ProductCard from '@/features/store/components/main/sections/catalog/main/ui/ProductCard';

interface Props {
  products: StoreProductCardItem[];
  slug: string;
  whatsApp?: string;
  hideCategory?: boolean;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
}

export default function ProductGridResults({
  products,
  slug,
  whatsApp,
  hideCategory = false,
  page = 1,
  totalPages = 1,
  onPageChange,
}: Props) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-8 pb-4 sm:px-6 sm:pt-10">
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-8 lg:gap-10">
        {products.map((product, index) => (
          <ProductCard
            key={product.variantId}
            product={product}
            slug={slug}
            whatsApp={whatsApp}
            eager={index < 2}
            paletteIndex={index}
            hideCategory={hideCategory}
          />
        ))}
      </div>

      {totalPages > 1 && onPageChange && (
        <nav
          aria-label="Paginación del catálogo"
          className="mt-14 flex items-center justify-center gap-2"
        >
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Página anterior"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/7 text-primary transition-colors hover:bg-primary/14 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
          >
            <CaretLeftIcon size={16} weight="bold" />
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNumber) => {
            const isCurrent = pageNumber === page;
            return (
              <button
                key={pageNumber}
                type="button"
                onClick={() => onPageChange(pageNumber)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-primary text-background'
                    : 'text-primary/65 hover:bg-primary/7 hover:text-primary'
                }`}
              >
                {pageNumber}
              </button>
            );
          })}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Página siguiente"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/7 text-primary transition-colors hover:bg-primary/14 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
          >
            <CaretRightIcon size={16} weight="bold" />
          </button>
        </nav>
      )}
    </section>
  );
}
