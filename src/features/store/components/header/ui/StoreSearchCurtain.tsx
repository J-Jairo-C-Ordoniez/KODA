'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MagnifyingGlassIcon, PackageIcon, XIcon } from '@phosphor-icons/react';
import { storeApi, type StoreProductCardItem } from '@/features/store/api/store.api';
import { formatCurrency } from '@/lib/formatters';
import { useStorefrontStore } from '@/store/useStorefrontStore';

interface Props {
  slug: string;
}

export default function StoreSearchCurtain({ slug }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const isOpen = useStorefrontStore((s) => s.isSearchOpen);
  const setSearchOpen = useStorefrontStore((s) => s.setSearchOpen);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<StoreProductCardItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults([]);
      return;
    }

    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!isOpen || !trimmed) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setIsLoading(true);
      storeApi
        .getCatalog(slug, { search: trimmed, limit: 4 }, controller.signal)
        .then((res) => setResults(res.items))
        .catch((err) => {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setResults([]);
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false);
        });
    }, 240);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, slug, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    if (trimmed) {
      router.push(`/${slug}?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push(`/${slug}/search`);
    }
  };

  return (
    <div
      className="fixed inset-x-0 top-[52px] bottom-0 z-40"
      role="dialog"
      aria-modal="true"
      aria-label="Buscador rápido de la tienda"
    >
      <div
        className="absolute inset-0 bg-background/35 backdrop-blur-xl animate-fade-in"
        onClick={() => setSearchOpen(false)}
        aria-hidden="true"
      />

      <div className="relative bg-background">
        <div className="mx-auto w-full max-w-5xl px-4 pt-8 pb-10 sm:px-8 sm:pt-12 sm:pb-12">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <MagnifyingGlassIcon
              size={22}
              weight="regular"
              aria-hidden="true"
              className="pointer-events-none shrink-0 text-foreground/60"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar prendas"
              className="w-full bg-transparent py-1.5 pl-3.5 pr-10 text-2xl font-medium leading-tight tracking-tight text-primary placeholder:text-foreground/55 focus:outline-none sm:text-3xl [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-0 inline-flex size-8 items-center justify-center rounded-full text-foreground/60 transition-colors hover:bg-primary/6 hover:text-primary cursor-pointer"
              >
                <XIcon size={18} weight="regular" aria-hidden="true" />
              </button>
            )}
          </form>

          {query.trim() && (
            <div className="mt-8 sm:mt-10">
              <p className="text-sm font-normal text-foreground/60">
                Resultados sugeridos
              </p>

              {isLoading ? (
                <p className="mt-4 text-base font-normal text-foreground/65">
                  Buscando prendas...
                </p>
              ) : results.length === 0 ? (
                <p className="mt-4 text-base font-normal text-foreground/75">
                  No encontramos coincidencias para &ldquo;{query.trim()}&rdquo;.
                </p>
              ) : (
                <div className="mt-4 space-y-6">
                  <ul className="divide-y divide-primary/8">
                    {results.map((item) => {
                      const img = item.images[0]?.content;
                      return (
                        <li key={item.variantId}>
                          <Link
                            href={`/${slug}/product/${item.variantId}`}
                            onClick={() => setSearchOpen(false)}
                            className="group -mx-3 flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-primary/5 sm:gap-5 sm:py-3.5"
                          >
                            <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-[#f5f5f7]">
                              {img ? (
                                <Image
                                  src={img}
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
                    onClick={handleSubmit}
                    className="inline-flex items-center gap-1 text-lg font-normal leading-relaxed text-blue-600 transition-colors hover:text-blue-800 hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 sm:text-xl md:text-2xl cursor-pointer"
                  >
                    <span>Ver todos los resultados para &ldquo;{query.trim()}&rdquo;</span>
                    <span aria-hidden="true">›</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
