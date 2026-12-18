'use client';

import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';

interface Props {
  query: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

export default function SearchBar({ query, onChange, onClear }: Props) {
  return (
    <header className="mx-auto mb-12 max-w-2xl space-y-6 text-center">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground/45">
          Búsqueda en tienda
        </p>
        <h1 className="text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-primary sm:text-5xl">
          Encuentra tu prenda
        </h1>
      </div>

      <div
        role="search"
        className="relative flex items-center rounded-full border border-primary/12 bg-primary/4 px-5 py-3.5 transition-colors focus-within:border-primary/35 focus-within:bg-background"
      >
        <MagnifyingGlassIcon
          size={20}
          weight="regular"
          aria-hidden="true"
          className="shrink-0 text-primary/45"
        />
        <input
          type="search"
          id="store-search"
          aria-label="Buscar prendas por nombre, color, talla o categoría"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Nombre, categoría, color o talla..."
          autoFocus
          autoComplete="off"
          className="w-full bg-transparent px-3 text-base font-medium tracking-tight text-primary placeholder:text-primary/35 focus:outline-none sm:text-lg"
        />
        {query && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Limpiar búsqueda"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/8 text-primary/65 transition-colors hover:bg-primary/15 hover:text-primary cursor-pointer"
          >
            <XIcon size={14} weight="bold" aria-hidden="true" />
          </button>
        )}
      </div>
    </header>
  );
}
