'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRightIcon, MagnifyingGlassIcon, PackageIcon, XIcon } from '@phosphor-icons/react';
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
  const facets = useStorefrontStore((s) => s.facets);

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
        className="absolute inset-0 bg-primary/20 backdrop-blur-sm animate-fade-in"
        onClick={() => setSearchOpen(false)}
        aria-hidden="true"
      />

      <div className="relative border-b border-primary/10 bg-background/95 backdrop-blur-2xl shadow-[0_24px_64px_rgba(9,9,11,0.12)]">
        <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-8 sm:py-8">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <MagnifyingGlassIcon
              size={22}
              weight="regular"
              aria-hidden="true"
              className="pointer-events-none absolute left-0 text-primary/45"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar prendas, colores, tallas o categorías..."
              className="w-full bg-transparent py-2.5 pl-9 pr-20 text-lg font-medium tracking-tight text-primary placeholder:text-primary/35 focus:outline-none sm:text-2xl"
            />
            <div className="absolute right-0 flex items-center gap-1">
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Limpiar texto"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-primary/50 transition-colors hover:bg-primary/6 hover:text-primary cursor-pointer"
                >
                  <XIcon size={16} weight="bold" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Buscar en el catálogo"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-background transition-transform hover:scale-105 cursor-pointer"
              >
                <ArrowRightIcon size={15} weight="bold" />
              </button>
            </div>
          </form>

          {!query.trim() && facets.categories.length > 0 && (
            <div className="mt-6 border-t border-primary/8 pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground/45">
                Explorar por categoría
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {facets.categories.slice(0, 6).map((cat) => (
                  <Link
                    key={cat.categoryId}
                    href={`/${slug}?category=${encodeURIComponent(cat.name.toLowerCase())}`}
                    onClick={() => setSearchOpen(false)}
                    className="rounded-full bg-primary/6 px-3.5 py-1.5 text-xs font-medium text-primary/80 transition-colors hover:bg-primary/12 hover:text-primary"
                  >
                    {cat.name}
                  </Link>
                ))}
                <Link
                  href={`/${slug}/search`}
                  onClick={() => setSearchOpen(false)}
                  className="rounded-full border border-primary/12 px-3.5 py-1.5 text-xs font-medium text-primary/70 transition-colors hover:border-primary/25 hover:text-primary"
                >
                  Búsqueda avanzada
                </Link>
              </div>
            </div>
          )}

          {query.trim() && (
            <div className="mt-5 border-t border-primary/8 pt-5">
              {isLoading ? (
                <p className="text-sm text-foreground/60">Buscando prendas...</p>
              ) : results.length === 0 ? (
                <p className="text-sm text-foreground/60">
                  No encontramos coincidencias para &ldquo;{query.trim()}&rdquo;.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {results.map((item) => {
                      const img = item.images[0]?.content;
                      return (
                        <Link
                          key={item.variantId}
                          href={`/${slug}/product/${item.variantId}`}
                          onClick={() => setSearchOpen(false)}
                          className="group flex items-center gap-3.5 rounded-2xl border border-primary/8 bg-primary/3 p-2.5 transition-colors hover:border-primary/20 hover:bg-primary/6"
                        >
                          <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-primary/5">
                            {img ? (
                              <Image
                                src={img}
                                alt={item.name}
                                fill
                                sizes="56px"
                                className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-primary/25">
                                <PackageIcon size={20} />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold tracking-tight text-primary">
                              {item.product.name}
                            </p>
                            <p className="truncate text-xs text-foreground/60">
                              {item.color} · Talla {item.size}
                            </p>
                            <p className="mt-0.5 text-xs font-semibold text-primary">
                              {formatCurrency(item.price)}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4c83df] hover:underline cursor-pointer"
                  >
                    <span>Ver todos los resultados para &ldquo;{query.trim()}&rdquo;</span>
                    <ArrowRightIcon size={14} weight="bold" />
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
