'use client';

import { CheckIcon } from '@phosphor-icons/react';
import type {
  StoreCatalogFacets,
  StoreFacetOption,
  StoreSortOption,
} from '@/features/store/api/store.api';
import { resolveColorHex } from '@/features/store/utils/colorSwatch';
import type { NormalizedStoreFilters } from '@/features/store/utils/storeFilters';

export type FilterPanelKey = 'size' | 'color' | 'sort';

export interface SortOptionItem {
  label: string;
  value: StoreSortOption;
}

interface Props {
  activePanel: FilterPanelKey;
  facets: StoreCatalogFacets;
  filters: NormalizedStoreFilters;
  sortOptions: readonly SortOptionItem[];
  onClose: () => void;
  onApplyFilters: (patch: Partial<NormalizedStoreFilters>) => void;
  onToggleSize: (size: string) => void;
  onToggleColor: (color: string) => void;
}

function isOptionSelected(selected: string[], value: string, mode: 'size' | 'color'): boolean {
  return selected.some((entry) =>
    mode === 'size'
      ? entry.toUpperCase() === value.toUpperCase()
      : entry.toLowerCase() === value.toLowerCase()
  );
}

function getItemTone(isSelected: boolean, hasAnySelection: boolean): string {
  if (isSelected) return 'text-primary';
  if (hasAnySelection) return 'text-primary/40 hover:text-primary';
  return 'text-primary/80 hover:text-primary';
}

export default function FilterCurtainPanel({
  activePanel,
  facets,
  filters,
  sortOptions,
  onClose,
  onApplyFilters,
  onToggleSize,
  onToggleColor,
}: Props) {
  const renderOptions = () => {
    if (activePanel === 'sort') {
      return (
        <ul className="space-y-2.5">
          {sortOptions.map((opt) => {
            const isSelected = filters.sort === opt.value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    onApplyFilters({ sort: opt.value });
                    onClose();
                  }}
                  className={`inline-flex items-center gap-2.5 text-left text-xl font-semibold tracking-tight transition-colors sm:text-2xl cursor-pointer ${
                    isSelected ? 'text-primary' : 'text-primary/45 hover:text-primary'
                  }`}
                >
                  <span>{opt.label}</span>
                  {isSelected && <CheckIcon size={17} weight="bold" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      );
    }

    const isSize = activePanel === 'size';
    const options: StoreFacetOption[] = isSize ? facets.sizes : facets.colors;
    const selectedValues = isSize ? filters.sizes : filters.colors;
    const hasSelection = selectedValues.length > 0;
    const useMultiColumn = options.length > 6;

    return (
      <ul
        className={
          useMultiColumn
            ? 'grid grid-cols-2 gap-x-10 gap-y-2.5 sm:grid-cols-3 md:grid-cols-4'
            : 'space-y-2.5'
        }
      >
        <li className={useMultiColumn ? 'col-span-full' : undefined}>
          <button
            type="button"
            aria-pressed={!hasSelection}
            onClick={() => {
              onApplyFilters(isSize ? { sizes: [] } : { colors: [] });
              onClose();
            }}
            className={`inline-flex items-center gap-2.5 text-left text-xl font-semibold tracking-tight transition-colors sm:text-2xl cursor-pointer ${
              !hasSelection ? 'text-primary' : 'text-primary/40 hover:text-primary'
            }`}
          >
            <span>{isSize ? 'Todas las tallas' : 'Todos los colores'}</span>
            {!hasSelection && <CheckIcon size={17} weight="bold" aria-hidden="true" />}
          </button>
        </li>

        {options.map((opt) => {
          const isSelected = isOptionSelected(
            selectedValues,
            opt.value,
            isSize ? 'size' : 'color'
          );
          const swatch = !isSize ? resolveColorHex(opt.value) : null;

          return (
            <li key={opt.value}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  if (isSize) {
                    onToggleSize(opt.value);
                  } else {
                    onToggleColor(opt.value);
                  }
                  onClose();
                }}
                className={`inline-flex items-center gap-2.5 text-left text-xl font-semibold tracking-tight transition-colors sm:text-2xl cursor-pointer ${getItemTone(
                  isSelected,
                  hasSelection
                )}`}
              >
                {swatch && (
                  <span
                    className="size-3.5 shrink-0 rounded-full border border-primary/20"
                    style={{ backgroundColor: swatch }}
                    aria-hidden="true"
                  />
                )}
                <span>{isSize ? `Talla ${opt.label}` : opt.label}</span>
                {isSelected && <CheckIcon size={16} weight="bold" aria-hidden="true" />}
              </button>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="absolute inset-x-0 top-full z-30">
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-dvh bg-primary/18 backdrop-blur-md animate-fade-in"
      />

      <div
        role="region"
        aria-label={
          activePanel === 'size'
            ? 'Opciones de talla'
            : activePanel === 'color'
              ? 'Opciones de color'
              : 'Opciones de ordenamiento'
        }
        className="relative max-h-[calc(100dvh-8.5rem)] overflow-y-auto border-b border-primary/10 bg-background shadow-[0_24px_64px_rgba(9,9,11,0.12)] animate-fade-in"
      >
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          {renderOptions()}
        </div>
      </div>
    </div>
  );
}
