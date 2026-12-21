'use client';

import type { StoreVariantSibling } from '@/features/store/api/store.api';
import { formatAttributeLabel, resolveColorHex } from '@/features/store/utils/colorSwatch';
import { formatCurrency } from '@/lib/formatters';

interface Props {
  variants: StoreVariantSibling[];
  selectedVariant: StoreVariantSibling;
  onSelectVariant: (variant: StoreVariantSibling) => void;
  categoryName?: string;
  description?: string | null;
}

export default function ProductVariantSelector({
  variants,
  selectedVariant,
  onSelectVariant,
  categoryName,
  description,
}: Props) {
  const uniqueSizes = Array.from(
    new Map(
      variants
        .filter((v) => v.size?.trim() && v.size.trim().toUpperCase() !== 'N/A')
        .map((v) => [v.size.trim().toUpperCase(), v.size.trim()])
    ).entries()
  );

  const uniqueColors = Array.from(
    new Map(
      variants
        .filter((v) => v.color?.trim())
        .map((v) => [v.color.trim().toLowerCase(), v.color.trim()])
    ).entries()
  );

  const selectedColorKey = selectedVariant.color?.trim().toLowerCase() ?? '';
  const selectedSizeKey = selectedVariant.size?.trim().toUpperCase() ?? '';

  const handleSelectColor = (colorKey: string) => {
    const exactMatch = variants.find(
      (v) =>
        v.color.trim().toLowerCase() === colorKey &&
        v.size.trim().toUpperCase() === selectedSizeKey
    );
    const fallbackMatch = variants.find(
      (v) => v.color.trim().toLowerCase() === colorKey
    );
    if (exactMatch || fallbackMatch) {
      onSelectVariant((exactMatch || fallbackMatch)!);
    }
  };

  const handleSelectSize = (sizeKey: string) => {
    const exactMatch = variants.find(
      (v) =>
        v.size.trim().toUpperCase() === sizeKey &&
        v.color.trim().toLowerCase() === selectedColorKey
    );
    const fallbackMatch = variants.find(
      (v) => v.size.trim().toUpperCase() === sizeKey
    );
    if (exactMatch || fallbackMatch) {
      onSelectVariant((exactMatch || fallbackMatch)!);
    }
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Talla — tarjetas apiladas estilo editorial */}
      {uniqueSizes.length > 0 && (
        <section aria-label="Selector de talla" className="space-y-4">
          <h2 className="text-2xl font-medium leading-[1.08] tracking-tight text-primary sm:text-3xl">
            Talla.{' '}
            <span className="font-normal text-foreground/60">
              Elige la ideal para ti.
            </span>
          </h2>

          <div className="space-y-3">
            {uniqueSizes.map(([sizeKey, rawSize]) => {
              const isSelected = sizeKey === selectedSizeKey;
              const matchingVariant =
                variants.find(
                  (v) =>
                    v.size.trim().toUpperCase() === sizeKey &&
                    v.color.trim().toLowerCase() === selectedColorKey
                ) ??
                variants.find((v) => v.size.trim().toUpperCase() === sizeKey);

              const variantStock = matchingVariant?.stock ?? 0;
              const hasStock = variantStock > 0;
              const isLowStock = variantStock > 0 && variantStock <= 2;

              return (
                <button
                  key={sizeKey}
                  type="button"
                  onClick={() => handleSelectSize(sizeKey)}
                  aria-pressed={isSelected}
                  className={`flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-primary bg-background ring-1 ring-primary'
                      : hasStock
                        ? 'border-primary/12 bg-background hover:border-primary/30'
                        : 'border-primary/10 bg-primary/5 opacity-55'
                  }`}
                >
                  <div className="min-w-0">
                    <span
                      className={`block text-base font-medium leading-tight tracking-tight text-primary sm:text-lg ${
                        !hasStock ? 'line-through' : ''
                      }`}
                    >
                      Talla {rawSize.toUpperCase()}
                    </span>
                    {!hasStock ? (
                      <span className="mt-1 block text-xs font-normal text-foreground/60">
                        Sin stock en esta talla
                      </span>
                    ) : isLowStock ? (
                      <span className="mt-1 block text-xs font-normal text-foreground/65">
                        Últimas unidades
                      </span>
                    ) : null}
                  </div>

                  {matchingVariant && (
                    <span className="shrink-0 text-base font-normal leading-tight tracking-tight text-foreground/75 tabular-nums">
                      {formatCurrency(matchingVariant.price)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Descripción libre sin bloque — escala exacta del Home */}
      {(description || categoryName) && (
        <aside className="space-y-2 border-t border-primary/10 pt-6 sm:space-y-3">
          {categoryName && (
            <h3 className="text-2xl font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-3xl">
              {categoryName}
            </h3>
          )}
          {description && (
            <p className="text-lg font-normal leading-relaxed text-pretty text-foreground/75 sm:text-xl">
              {description}
            </p>
          )}
        </aside>
      )}

      {/* Color — swatches circulares */}
      {uniqueColors.length > 0 && (
        <section aria-label="Selector de color" className="space-y-4">
          <h2 className="text-2xl font-medium leading-[1.08] tracking-tight text-primary sm:text-3xl">
            Color.{' '}
            <span className="font-normal text-foreground/60">
              Elige tu favorito.
            </span>
          </h2>

          <p className="text-sm font-medium leading-snug tracking-tight text-primary sm:text-base">
            Color —{' '}
            <span className="font-normal text-foreground/75">
              {formatAttributeLabel(selectedVariant.color)}
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {uniqueColors.map(([colorKey, rawColor]) => {
              const isSelected = colorKey === selectedColorKey;
              const swatch = resolveColorHex(rawColor) ?? '#D3D3CF';
              const label = formatAttributeLabel(rawColor);

              return (
                <button
                  key={colorKey}
                  type="button"
                  onClick={() => handleSelectColor(colorKey)}
                  aria-pressed={isSelected}
                  aria-label={`Color ${label}`}
                  title={label}
                  className={`inline-flex size-9 items-center justify-center rounded-full border border-primary/15 transition-all cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                      : 'hover:ring-2 hover:ring-primary/25 hover:ring-offset-2 hover:ring-offset-background'
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
