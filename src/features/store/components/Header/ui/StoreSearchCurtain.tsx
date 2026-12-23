'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import { useStorefrontStore } from '@/store/useStorefrontStore';
import { useStoreSearch } from '@/features/store/hooks/useStoreSearch';
import StoreSearchSuggestions from './StoreSearchSuggestions';

interface Props {
  slug: string;
}

export default function StoreSearchCurtain({ slug }: Props) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);

  const isOpen = useStorefrontStore((s) => s.isSearchOpen);
  const setSearchOpen = useStorefrontStore((s) => s.setSearchOpen);

  const { query, setQuery, results, total, isLoading, error, reset } = useStoreSearch(slug, isOpen);

  useEffect(() => {
    if (!isOpen) {
      reset();
      previouslyFocusedElementRef.current?.focus();
      previouslyFocusedElementRef.current = null;
      return;
    }

    previouslyFocusedElementRef.current = document.activeElement as HTMLElement | null;
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, [isOpen, reset]);

  useEffect(() => {
    if (!isOpen || !dialogRef.current) return;

    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusableElements = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? []
      );
      if (focusableElements.length === 0) return;

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', trapFocus);
    return () => document.removeEventListener('keydown', trapFocus);
  }, [isOpen]);

  if (!isOpen) return null;

  const navigateToSearch = () => {
    const trimmed = query.trim();
    setSearchOpen(false);
    if (trimmed) {
      router.push(`/${slug}?search=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateToSearch();
  };

  return (
    <div
      ref={dialogRef}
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
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Cerrar buscador"
              className="ml-2 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-foreground/60 transition-colors hover:bg-primary/6 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
            >
              <XIcon size={20} weight="regular" aria-hidden="true" />
            </button>
          </form>

          <StoreSearchSuggestions
            slug={slug}
            query={query.trim()}
            results={results}
            total={total}
            isLoading={isLoading}
            error={error}
            onClose={() => setSearchOpen(false)}
            onViewAll={navigateToSearch}
          />
        </div>
      </div>
    </div>
  );
}
