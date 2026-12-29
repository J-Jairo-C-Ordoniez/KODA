'use client';

import { useState } from 'react';
import Image from 'next/image';
import { PackageIcon, PlusIcon, ProhibitIcon, WarningCircleIcon } from '@phosphor-icons/react';
import Button from '@/shared/components/Button';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/shared/utils/cn';
import type { POSVariant } from '@/features/dashboard/business/hooks/useSalesPOS';

const LOW_STOCK_THRESHOLD = 2;

interface POSVariantCardProps {
  variant: POSVariant;
  eager?: boolean;
  onAddToCart: (variantId: string) => void;
}

export default function POSVariantCard({ variant, eager = false, onAddToCart }: POSVariantCardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const isOutOfStock = variant.stock <= 0;
  const isLowStock = variant.stock > 0 && variant.stock <= LOW_STOCK_THRESHOLD;

  const handleAdd = () => {
    if (isOutOfStock) return;
    setIsAdding(true);
    onAddToCart(variant.variantId);
    window.setTimeout(() => setIsAdding(false), 260);
  };

  const cardSurfaceClass = isOutOfStock
    ? 'cursor-not-allowed border-red-500/25 bg-background shadow-[0_14px_38px_rgba(220,38,38,0.07)]'
    : cn(
        'cursor-pointer border-primary/[0.06] bg-background shadow-[0_14px_38px_rgba(9,9,11,0.06)] hover:-translate-y-0.5 hover:shadow-[0_18px_46px_rgba(9,9,11,0.09)]',
        isAdding && 'scale-[0.98]'
      );

  return (
    <article
      onClick={!isOutOfStock ? handleAdd : undefined}
      className={cn(
        'group flex select-none flex-col justify-between rounded-3xl border p-6 transition-all duration-200',
        cardSurfaceClass
      )}
    >
      <div>
        <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {isOutOfStock ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/12 px-3 py-1 text-sm font-semibold leading-snug text-red-600 sm:text-[15px]">
                <WarningCircleIcon size={18} weight="fill" aria-hidden="true" className="shrink-0" />
                Agotado
              </span>
            ) : isLowStock ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/12 px-3 py-1 text-sm font-semibold leading-snug text-amber-700 sm:text-[15px]">
                <WarningCircleIcon size={18} weight="fill" aria-hidden="true" className="shrink-0" />
                {variant.stock} {variant.stock === 1 ? 'disponible' : 'disponibles'}
              </span>
            ) : (
              <span className="text-sm font-medium leading-snug text-emerald-600 sm:text-base tabular-nums">
                {variant.stock} disponibles
              </span>
            )}
          </div>

          <span className="shrink-0 font-mono text-xs font-medium tracking-wide text-foreground/65 tabular-nums sm:text-sm">
            {variant.sku || 'Sin SKU'}
          </span>
        </header>

        <div className="relative aspect-[4/3] w-full overflow-hidden transition-transform duration-300 group-hover:scale-[1.01]">
          {variant.primaryImage && variant.primaryImage !== '/placeholder-product.png' ? (
            <Image
              src={variant.primaryImage}
              alt={variant.name}
              fill
              loading={eager ? 'eager' : undefined}
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className={cn(
                'h-full w-full object-contain p-2 transition-all duration-300',
                isOutOfStock && 'opacity-55 grayscale-[35%]'
              )}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-primary/25">
              <PackageIcon size={44} weight="regular" aria-hidden="true" />
              <span className="text-sm font-medium text-foreground/45">Sin imagen</span>
            </div>
          )}

          {isOutOfStock && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-2xl bg-background/55 backdrop-blur-[1px]">
              <ProhibitIcon size={28} className="text-red-500" weight="regular" aria-hidden="true" />
              <span className="text-xs font-semibold text-red-600">Sin stock</span>
            </div>
          )}

          {isAdding && !isOutOfStock && (
            <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-primary/8 animate-in fade-in duration-150">
              <div className="flex size-11 items-center justify-center rounded-full bg-primary text-background shadow-md">
                <PlusIcon size={20} weight="bold" aria-hidden="true" />
              </div>
            </div>
          )}
        </div>

        <div className="mt-5">
          <h3
            className={cn(
              'text-xl font-semibold leading-[1.15] tracking-[-0.025em] transition-colors sm:text-2xl',
              isOutOfStock
                ? 'text-primary/65'
                : 'text-primary group-hover:text-editorial-blue'
            )}
          >
            {variant.productName} · {variant.name}
          </h3>

          <div className="mt-2 flex flex-col gap-0.5 text-base font-normal leading-relaxed text-foreground/65 sm:text-[17px]">
            <p>
              <span className="font-semibold text-primary">Color</span> — {variant.color || 'N/A'}
            </p>
            <p>
              <span className="font-semibold text-primary">Talla</span> — {variant.size || 'N/A'}
            </p>
          </div>
        </div>
      </div>

      <footer className="mt-5 flex items-center justify-between gap-3 border-t border-primary/8 pt-4">
        <div className="min-w-0">
          <span className="sr-only">Precio</span>
          <p
            className={cn(
              'truncate text-2xl font-semibold leading-none tracking-tight tabular-nums sm:text-[1.75rem]',
              isOutOfStock ? 'text-primary/60' : 'text-primary'
            )}
          >
            {formatCurrency(Number(variant.price))}
          </p>
        </div>

        <Button
          type="button"
          variant="dark"
          shape="pill"
          size="md"
          onClick={(e) => {
            e.stopPropagation();
            handleAdd();
          }}
          disabled={isOutOfStock}
          title={isOutOfStock ? 'Sin stock disponible' : 'Agregar al ticket'}
          className="shrink-0"
        >
          Agregar
        </Button>
      </footer>
    </article>
  );
}
