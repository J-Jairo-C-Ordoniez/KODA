'use client';

import Image from 'next/image';
import Link from 'next/link';
import { PackageIcon } from '@phosphor-icons/react';
import type { StoreProductCardItem } from '@/features/store/api/store.api';
import { formatCurrency } from '@/lib/formatters';

interface Props {
  slug: string;
  query: string;
  results: StoreProductCardItem[];
  total: number;
  isLoading: boolean;
  error: string | null;
  onClose: () => void;
  onViewAll: () => void;
}

export default function StoreSearchSuggestions({
  slug,
  query,
  results,
  total,
  isLoading,
  error,
  onClose,
  onViewAll,
}: Props) {
  if (!query) return null;

  return (
    <div className="mt-8 sm:mt-10">
      <p className="text-sm font-normal text-foreground/60">
        {isLoading ? 'Buscando prendas...' : `${total} ${total === 1 ? 'resultado' : 'resultados'} para “${query}”`}
      </p>

      {error ? (
        <p className="mt-4 text-base font-normal text-red-700">{error}</p>
      ) : isLoading ? null : results.length === 0 ? (
        <p className="mt-4 text-base font-normal text-foreground/75">
          No encontramos coincidencias para &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="mt-4 space-y-6">
          <ul className="divide-y divide-primary/8">
            {results.map((item) => {
              const image = item.images[0]?.content;
              return (
                <li key={item.variantId}>
                  <Link
                    href={`/${slug}/product/${item.variantId}`}
                    onClick={onClose}
                    className="group -mx-3 flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-primary/5 sm:gap-5 sm:py-3.5"
                  >
                    <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-[#f5f5f7]">
                      {image ? (
                        <Image
                          src={image}
                          alt={item.product.name}
                          fill
                          sizes="64px"
                          className="object-contain object-center p-1.5 transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-primary/25">
                          <PackageIcon size={22} weight="light" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="truncate text-base font-medium leading-snug tracking-tight text-primary sm:text-lg">
                        {item.product.name}
                      </p>
                      <p className="truncate text-sm font-normal leading-relaxed text-foreground/65">
                        {item.product.category?.name}
                        {item.size?.trim() && item.size.trim().toUpperCase() !== 'N/A'
                          ? ` · Talla ${item.size.trim().toUpperCase()}`
                          : ''}
                      </p>
                    </div>
                    <p className="shrink-0 text-base font-medium leading-none tracking-tight text-primary tabular-nums sm:text-lg">
                      {formatCurrency(item.price)}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-lg font-normal leading-relaxed text-blue-600 transition-colors hover:text-blue-800 hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 sm:text-xl md:text-2xl cursor-pointer"
          >
            <span>Ver todos los resultados para &ldquo;{query}&rdquo;</span>
            <span aria-hidden="true">›</span>
          </button>
        </div>
      )}
    </div>
  );
}
