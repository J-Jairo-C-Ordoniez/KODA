'use client';

import { formatAttributeLabel, resolveColorHex } from '@/features/store/utils/colorSwatch';
import { formatCurrency } from '@/lib/formatters';

interface Props {
  categoryName?: string;
  productName: string;
  price: number;
  color?: string;
  size?: string;
  stock: number;
  description?: string | null;
}

export default function ProductHeaderInfo({
  categoryName,
  productName,
  price,
  color,
  size,
  stock,
  description,
}: Props) {
  const colorFormatted = color ? formatAttributeLabel(color) : null;
  const swatch = color ? resolveColorHex(color) : null;

  return (
    <header className="flex flex-col gap-4 border-b border-primary/10 pb-6">
      <div className="space-y-2">
        {categoryName && (
          <span className="inline-block rounded-full bg-primary/6 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary/70">
            {categoryName}
          </span>
        )}

        <h1 className="text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-primary sm:text-4xl">
          {productName}
        </h1>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
          {formatCurrency(price)}
        </p>

        {stock <= 0 ? (
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary/70">
            Agotado
          </span>
        ) : stock <= 5 ? (
          <span className="rounded-full bg-[#4c83df]/12 px-3 py-1 text-xs font-semibold text-[#4c83df]">
            Últimas {stock} unidades
          </span>
        ) : (
          <span className="rounded-full bg-[#4A7C6F]/12 px-3 py-1 text-xs font-semibold text-[#4A7C6F]">
            Disponible
          </span>
        )}
      </div>

      {(colorFormatted || size) && (
        <div className="flex flex-wrap items-center gap-3 text-sm text-foreground/70">
          {colorFormatted && (
            <span className="inline-flex items-center gap-2">
              {swatch && (
                <span
                  className="size-3 rounded-full border border-primary/20"
                  style={{ backgroundColor: swatch }}
                  aria-hidden="true"
                />
              )}
              <span>
                Color: <strong className="font-semibold text-primary">{colorFormatted}</strong>
              </span>
            </span>
          )}
          {colorFormatted && size && (
            <span className="text-primary/25" aria-hidden="true">
              ·
            </span>
          )}
          {size && (
            <span>
              Talla: <strong className="font-semibold text-primary">{size}</strong>
            </span>
          )}
        </div>
      )}

      {description && (
        <p className="pt-1 text-base font-normal leading-relaxed text-foreground/75">
          {description}
        </p>
      )}
    </header>
  );
}
