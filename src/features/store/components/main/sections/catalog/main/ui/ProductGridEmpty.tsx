'use client';

import { ShoppingBagIcon } from '@phosphor-icons/react';
import Button from '@/shared/components/Button';

interface Props {
  hasActiveFilter?: boolean;
  filterLabel?: string;
  onClearFilters?: () => void;
}

export default function ProductGridEmpty({ hasActiveFilter, filterLabel, onClearFilters }: Props) {
  return (
    <div className="mx-auto my-10 flex w-full max-w-lg flex-col items-center justify-center gap-5 rounded-3xl border border-primary/10 bg-primary/4 px-6 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-primary text-background">
        <ShoppingBagIcon size={24} weight="regular" />
      </span>

      <div className="space-y-2">
        <h3 className="text-xl font-semibold tracking-tight text-primary">
          {hasActiveFilter ? 'Sin coincidencias' : 'Catálogo sin existencias'}
        </h3>
        <p className="mx-auto max-w-sm text-sm leading-relaxed text-foreground/70 sm:text-base">
          {hasActiveFilter
            ? filterLabel
              ? `No encontramos prendas para "${filterLabel}". Prueba ajustando tus filtros.`
              : 'No encontramos prendas con los filtros seleccionados.'
            : 'Esta tienda aún no tiene prendas publicadas en su catálogo.'}
        </p>
      </div>

      {hasActiveFilter && onClearFilters && (
        <Button variant="dark" shape="pill" size="md" onClick={onClearFilters}>
          Ver todo el catálogo
        </Button>
      )}
    </div>
  );
}
