'use client';

import { useEffect, useRef, useState } from 'react';
import { CaretDownIcon } from '@phosphor-icons/react';
import type { StoreCatalogFacets } from '@/features/store/api/store.api';
import { formatAttributeLabel, resolveColorHex } from '@/features/store/utils/colorSwatch';
import type { NormalizedStoreFilters } from '@/store/useStorefrontStore';
import CategoryFilterBar from '../ui/CategoryFilterBar';
import FilterCurtainPanel, {
  type FilterPanelKey,
  type SortOptionItem,
} from '../ui/FilterCurtainPanel';

interface Props {
  facets: StoreCatalogFacets;
  filters: NormalizedStoreFilters;
  onApplyFilters: (patch: Partial<NormalizedStoreFilters>) => void;
  onToggleColor: (color: string) => void;
  onToggleSize: (size: string) => void;
}

const SORT_OPTIONS: readonly SortOptionItem[] = [
  { label: 'Destacados', value: 'popular' },
  { label: 'Más recientes', value: 'newest' },
  { label: 'Menor precio', value: 'price_asc' },
  { label: 'Mayor precio', value: 'price_desc' },
];

const QUICK_DEPARTMENTS = [
  { label: 'Todo', value: '' },
  { label: 'Mujer', value: 'mujer' },
  { label: 'Hombre', value: 'hombre' },
] as const;

export default function FilterBar({
  facets,
  filters,
  onApplyFilters,
  onToggleColor,
  onToggleSize,
}: Props) {
  const [openPanel, setOpenPanel] = useState<FilterPanelKey | null>(null);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!openPanel) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenPanel(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPanel(null);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openPanel]);

  const togglePanel = (panel: FilterPanelKey) => {
    setOpenPanel((current) => (current === panel ? null : panel));
  };

  const selectedSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === filters.sort)?.label ?? 'Destacados';

  const singleColorHex =
    filters.colors.length === 1 ? resolveColorHex(filters.colors[0]) : null;

  return (
    <>
      <CategoryFilterBar
        categories={facets.categories}
        selectedCategory={filters.category}
        onSelectCategory={(category) => onApplyFilters({ category })}
      />

      <section
        ref={barRef}
        aria-label="Controles de filtrado y ordenamiento"
        className={`sticky top-[52px] z-30 w-full border-t border-primary/10 ${
          openPanel ? 'bg-background' : 'border-b bg-background/92 backdrop-blur-xl'
        }`}
      >
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2.5 px-4 py-3.5 sm:gap-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-full bg-primary/6 p-1 lg:hidden">
              {QUICK_DEPARTMENTS.map((dept) => {
                const isSelected = filters.gender === dept.value;
                return (
                  <button
                    key={dept.label}
                    type="button"
                    onClick={() => onApplyFilters({ gender: dept.value })}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-primary text-background shadow-xs'
                        : 'text-primary/70 hover:text-primary'
                    }`}
                  >
                    {dept.label}
                  </button>
                );
              })}
            </div>

            {facets.sizes.length > 0 && (
              <button
                type="button"
                onClick={() => togglePanel('size')}
                aria-expanded={openPanel === 'size'}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-sm cursor-pointer ${
                  filters.sizes.length > 0 || openPanel === 'size'
                    ? 'bg-primary text-background'
                    : 'bg-primary/7 text-primary hover:bg-primary/12'
                }`}
              >
                {filters.sizes.length === 0 ? (
                  <span>Talla</span>
                ) : filters.sizes.length === 1 ? (
                  <span>
                    <span className="text-background/70">Talla: </span>
                    <span className="font-semibold">{filters.sizes[0].toUpperCase()}</span>
                  </span>
                ) : (
                  <span>
                    <span>Talla</span>
                    <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-background px-1 text-[11px] font-bold text-primary">
                      {filters.sizes.length}
                    </span>
                  </span>
                )}
                <CaretDownIcon
                  size={14}
                  weight="bold"
                  className={`transition-transform duration-200 ${
                    filters.sizes.length > 0 || openPanel === 'size'
                      ? 'text-background/75'
                      : 'text-primary/60'
                  } ${openPanel === 'size' ? 'rotate-180' : ''}`}
                />
              </button>
            )}

            {facets.colors.length > 0 && (
              <button
                type="button"
                onClick={() => togglePanel('color')}
                aria-expanded={openPanel === 'color'}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-sm cursor-pointer ${
                  filters.colors.length > 0 || openPanel === 'color'
                    ? 'bg-primary text-background'
                    : 'bg-primary/7 text-primary hover:bg-primary/12'
                }`}
              >
                {singleColorHex && (
                  <span
                    className="size-2.5 shrink-0 rounded-full border border-background/40"
                    style={{ backgroundColor: singleColorHex }}
                    aria-hidden="true"
                  />
                )}

                {filters.colors.length === 0 ? (
                  <span>Color</span>
                ) : filters.colors.length === 1 ? (
                  <span>
                    <span className="text-background/70">Color: </span>
                    <span className="font-semibold">
                      {formatAttributeLabel(filters.colors[0])}
                    </span>
                  </span>
                ) : (
                  <span>
                    <span>Color</span>
                    <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-background px-1 text-[11px] font-bold text-primary">
                      {filters.colors.length}
                    </span>
                  </span>
                )}
                <CaretDownIcon
                  size={14}
                  weight="bold"
                  className={`transition-transform duration-200 ${
                    filters.colors.length > 0 || openPanel === 'color'
                      ? 'text-background/75'
                      : 'text-primary/60'
                  } ${openPanel === 'color' ? 'rotate-180' : ''}`}
                />
              </button>
            )}
          </div>

          <div className="ml-auto shrink-0">
            <button
              type="button"
              onClick={() => togglePanel('sort')}
              aria-expanded={openPanel === 'sort'}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-sm cursor-pointer ${
                openPanel === 'sort'
                  ? 'bg-primary text-background'
                  : 'bg-primary/7 text-primary hover:bg-primary/12'
              }`}
            >
              <span className={openPanel === 'sort' ? 'text-background/70' : 'text-foreground/60'}>
                Ordenar:
              </span>
              <span className="font-semibold">{selectedSortLabel}</span>
              <CaretDownIcon
                size={14}
                weight="bold"
                className={`transition-transform duration-200 ${
                  openPanel === 'sort' ? 'rotate-180 text-background/75' : 'text-primary/60'
                }`}
              />
            </button>
          </div>
        </div>

        {openPanel && (
          <FilterCurtainPanel
            activePanel={openPanel}
            facets={facets}
            filters={filters}
            sortOptions={SORT_OPTIONS}
            onClose={() => setOpenPanel(null)}
            onApplyFilters={onApplyFilters}
            onToggleSize={onToggleSize}
            onToggleColor={onToggleColor}
          />
        )}
      </section>
    </>
  );
}
