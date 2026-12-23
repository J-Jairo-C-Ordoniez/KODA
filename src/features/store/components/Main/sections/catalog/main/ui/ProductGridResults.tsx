'use client';

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import type { StoreProductCardItem } from '@/features/store/api/store.api';
import ProductCard from '@/features/store/components/Main/sections/catalog/main/ui/ProductCard';

interface Props {
  products: StoreProductCardItem[];
  slug: string;
  whatsApp?: string;
  hideCategory?: boolean;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
}

function getPaginationItems(currentPage: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const safeCurrent = Math.min(totalPages, Math.max(1, currentPage));
  const pages = new Set<number>([1, totalPages, safeCurrent]);

  if (safeCurrent - 1 > 1) pages.add(safeCurrent - 1);
  if (safeCurrent + 1 < totalPages) pages.add(safeCurrent + 1);

  if (safeCurrent <= 3) {
    pages.add(2);
    pages.add(3);
  }

  if (safeCurrent >= totalPages - 2) {
    pages.add(totalPages - 1);
    pages.add(totalPages - 2);
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const items: Array<number | 'ellipsis'> = [];

  for (let i = 0; i < sorted.length; i++) {
    const value = sorted[i];
    const prev = sorted[i - 1];
    if (prev !== undefined && value - prev > 1) {
      items.push('ellipsis');
    }
    items.push(value);
  }

  return items;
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
  const paginationItems = totalPages > 1 ? getPaginationItems(page, totalPages) : [];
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

          {paginationItems.map((item, idx) => {
            if (item === 'ellipsis') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  aria-hidden="true"
                  className="inline-flex h-10 min-w-8 items-center justify-center px-1 text-xs font-medium text-primary/45 select-none"
                >
                  …
                </span>
              );
            }

            const isCurrent = item === page;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${isCurrent
                  ? 'bg-primary text-background'
                  : 'text-primary/65 hover:bg-primary/7 hover:text-primary'
                  }`}
              >
                {item}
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
