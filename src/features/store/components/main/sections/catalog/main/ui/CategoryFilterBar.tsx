'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import type { StoreCategoryFacet } from '@/features/store/api/store.api';

interface Props {
  categories: StoreCategoryFacet[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

function isCategorySelected(cat: StoreCategoryFacet, selectedCategory: string): boolean {
  if (!selectedCategory) return false;
  const normalizedSelected = selectedCategory.toLowerCase();
  return cat.name.toLowerCase() === normalizedSelected || cat.categoryId === selectedCategory;
}

export default function CategoryFilterBar({
  categories,
  selectedCategory,
  onSelectCategory,
}: Props) {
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

  if (categories.length === 0) return null;

  return (
    <nav
      aria-label="Filtrar por categoría"
      className="mx-auto flex w-full max-w-6xl justify-center px-4 pb-6 sm:px-6 sm:pb-8"
    >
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
            aria-pressed={!selectedCategory}
            onClick={() => onSelectCategory('')}
            className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-normal leading-relaxed outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent sm:px-5 sm:py-2 sm:text-base cursor-pointer ${
              !selectedCategory
                ? 'bg-primary text-background shadow-sm'
                : 'text-foreground/75 hover:bg-primary/8 hover:text-foreground'
            }`}
          >
            Todas
          </button>

          {categories.map((cat) => {
            const isSelected = isCategorySelected(cat, selectedCategory);
            const normalizedName = cat.name.toLowerCase();

            return (
              <button
                key={cat.categoryId}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectCategory(isSelected ? '' : normalizedName)}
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
  );
}
