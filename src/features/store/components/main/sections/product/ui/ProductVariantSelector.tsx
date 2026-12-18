'use client';

import { CheckIcon } from '@phosphor-icons/react';
import type { StoreVariantSibling } from '@/features/store/api/store.api';
import { formatAttributeLabel, resolveColorHex } from '@/features/store/utils/colorSwatch';

interface Props {
  variants: StoreVariantSibling[];
  selectedVariant: StoreVariantSibling;
  onSelectVariant: (variant: StoreVariantSibling) => void;
}

export default function ProductVariantSelector({
  variants,
  selectedVariant,
  onSelectVariant,
}: Props) {
  if (!variants || variants.length <= 1) return null;

  const uniqueColors = Array.from(
    new Map(
      variants
        .filter((v) => v.color?.trim())
        .map((v) => [v.color.trim().toLowerCase(), v.color.trim()])
    ).entries()
  );

  const uniqueSizes = Array.from(
    new Map(
      variants
        .filter((v) => v.size?.trim())
        .map((v) => [v.size.trim().toUpperCase(), v.size.trim()])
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
    <section aria-label="Opciones de color y talla" className="space-y-6">
      {uniqueColors.length > 0 && (
        <div className="space-y-2.5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground/55">
            Color
          </h2>
          <div className="flex flex-wrap gap-2">
            {uniqueColors.map(([colorKey, rawColor]) => {
              const isSelected = colorKey === selectedColorKey;
              const swatch = resolveColorHex(rawColor);

              return (
                <button
                  key={colorKey}
                  type="button"
                  onClick={() => handleSelectColor(colorKey)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-background shadow-sm'
                      : 'border border-primary/12 bg-primary/4 text-primary hover:border-primary/25'
                  }`}
                >
                  {swatch && (
                    <span
                      className="size-3 rounded-full border border-primary/20 shrink-0"
                      style={{ backgroundColor: swatch }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{formatAttributeLabel(rawColor)}</span>
                  {isSelected && <CheckIcon size={13} weight="bold" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {uniqueSizes.length > 0 && (
        <div className="space-y-2.5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground/55">
            Talla
          </h2>
          <div className="flex flex-wrap gap-2">
            {uniqueSizes.map(([sizeKey, rawSize]) => {
              const isSelected = sizeKey === selectedSizeKey;
              const matchingVariant =
                variants.find(
                  (v) =>
                    v.size.trim().toUpperCase() === sizeKey &&
                    v.color.trim().toLowerCase() === selectedColorKey
                ) ??
                variants.find((v) => v.size.trim().toUpperCase() === sizeKey);

              const hasStock = (matchingVariant?.stock ?? 0) > 0;

              return (
                <button
                  key={sizeKey}
                  type="button"
                  onClick={() => handleSelectSize(sizeKey)}
                  aria-pressed={isSelected}
                  className={`min-w-12 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-background shadow-sm'
                      : hasStock
                        ? 'border border-primary/12 bg-primary/4 text-primary hover:border-primary/25'
                        : 'border border-primary/8 bg-primary/2 text-primary/35 line-through'
                  }`}
                >
                  {rawSize}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
