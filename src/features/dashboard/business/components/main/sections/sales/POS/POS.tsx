'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CaretLeftIcon,
  CaretRightIcon,
  MagnifyingGlassIcon,
  SpinnerGapIcon,
  XIcon,
} from '@phosphor-icons/react';
import POSVariantCard from '@/features/dashboard/business/components/main/sections/sales/POS/ui/POSVariantCard';
import type { Category } from '@/features/dashboard/business/api/products.api';
import type { POSVariant } from '@/features/dashboard/business/hooks/useSalesPOS';

interface POSCatalogProps {
  categories?: Category[];
  variants?: POSVariant[];
  searchQuery?: string;
  onSearchChange: (query: string) => void;
  selectedCategory?: string | null;
  onCategorySelect?: (categoryId: string | null) => void;
  onAddToCart: (variantId: string) => void;
  isSearching?: boolean;
}

export default function POSCatalog({
  categories = [],
  variants = [],
  searchQuery = '',
  onSearchChange,
  selectedCategory = null,
  onCategorySelect,
  onAddToCart,
  isSearching = false,
}: POSCatalogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const { scrollLeft, scrollWidth, clientWidth } = track;
    const overflowing = scrollWidth - clientWidth > 4;

    setCanScrollPrev(overflowing && scrollLeft > 4);
    setCanScrollNext(overflowing && scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const frameId = window.requestAnimationFrame(updateScrollState);

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateScrollState);
      return () => {
        window.cancelAnimationFrame(frameId);
        window.removeEventListener('resize', updateScrollState);
      };
    }

    const observer = new ResizeObserver(updateScrollState);
    observer.observe(track);
    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [categories.length, updateScrollState]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const activeEl = track.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }
  }, [selectedCategory]);

  const scrollByDirection = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    const step = Math.max(track.clientWidth * 0.65, 180);
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <article className="min-w-0 space-y-6">
      {/* Buscador estilo Store (StoreSearchCurtain) */}
      <div className="border-b border-primary/10 pb-3 transition-colors focus-within:border-primary/30">
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="relative flex items-center"
        >
          {isSearching ? (
            <SpinnerGapIcon
              size={22}
              aria-hidden="true"
              className="pointer-events-none shrink-0 animate-spin text-foreground/60"
            />
          ) : (
            <MagnifyingGlassIcon
              size={22}
              weight="regular"
              aria-hidden="true"
              className="pointer-events-none shrink-0 text-foreground/60"
            />
          )}

          <input
            ref={inputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar prendas"
            aria-label="Buscar prendas"
            className="w-full bg-transparent py-1.5 pl-3.5 pr-10 text-xl font-medium leading-tight tracking-tight text-primary placeholder:text-foreground/50 focus:outline-none sm:text-2xl [&::-webkit-search-cancel-button]:hidden"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                inputRef.current?.focus();
              }}
              aria-label="Limpiar búsqueda"
              title="Limpiar búsqueda"
              className="absolute right-0 inline-flex size-8 items-center justify-center rounded-full text-foreground/60 transition-colors hover:bg-primary/6 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
            >
              <XIcon size={18} weight="regular" aria-hidden="true" />
            </button>
          )}
        </form>
      </div>

      {/* Barra de categorías exacta de Store (CategoryFilterBar) */}
      {categories.length > 0 && (
        <nav aria-label="Filtrar por categoría" className="flex w-full justify-start">
          <div className="inline-flex max-w-full items-center rounded-full bg-primary/7 p-1">
            {canScrollPrev && (
              <button
                type="button"
                onClick={() => scrollByDirection(-1)}
                aria-label="Desplazar categorías a la izquierda"
                className="grid size-8 shrink-0 place-items-center rounded-full text-foreground/75 transition-colors hover:bg-primary/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent sm:size-10 cursor-pointer"
              >
                <CaretLeftIcon size={16} weight="bold" aria-hidden="true" />
              </button>
            )}

            <div
              ref={trackRef}
              onScroll={updateScrollState}
              className="flex min-w-0 items-center gap-1 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <button
                type="button"
                aria-pressed={selectedCategory === null}
                onClick={() => onCategorySelect?.(null)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-normal leading-relaxed outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:py-2 sm:text-base cursor-pointer ${
                  selectedCategory === null
                    ? 'bg-primary text-background shadow-sm'
                    : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
                }`}
              >
                {searchQuery.trim() ? 'Resultados' : 'Todas'}
              </button>

              {categories.map((cat) => {
                const isSelected = selectedCategory === cat.categoryId;
                return (
                  <button
                    key={cat.categoryId}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onCategorySelect?.(isSelected ? null : cat.categoryId)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-normal leading-relaxed outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:py-2 sm:text-base cursor-pointer ${
                      isSelected
                        ? 'bg-primary text-background shadow-sm'
                        : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {canScrollNext && (
              <button
                type="button"
                onClick={() => scrollByDirection(1)}
                aria-label="Desplazar categorías a la derecha"
                className="grid size-8 shrink-0 place-items-center rounded-full text-foreground/75 transition-colors hover:bg-primary/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent sm:size-10 cursor-pointer"
              >
                <CaretRightIcon size={16} weight="bold" aria-hidden="true" />
              </button>
            )}
          </div>
        </nav>
      )}

      {variants.length === 0 ? (
        <div className="mx-auto flex min-h-[44svh] w-full max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
          <h4 className="text-2xl font-medium leading-tight tracking-tight text-primary sm:text-3xl">
            {searchQuery.trim() ? 'Sin resultados.' : 'Catálogo vacío.'}
          </h4>
          <p className="mt-3 max-w-md text-base font-normal leading-relaxed text-pretty text-foreground/70 sm:text-lg">
            {searchQuery.trim()
              ? `No hay variantes que coincidan con “${searchQuery.trim()}”. Intenta con otro nombre, color, talla o SKU.`
              : 'Agrega productos desde la sección de Productos para verlos aquí.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
          {variants.map((variant, index) => (
            <POSVariantCard
              key={variant.variantId}
              variant={variant}
              eager={index < 2}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </article>
  );
}
