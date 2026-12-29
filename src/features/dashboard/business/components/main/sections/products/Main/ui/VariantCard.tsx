'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CheckIcon,
  EyeSlashIcon,
  MinusIcon,
  PackageIcon,
  PlusIcon,
  SpinnerGapIcon,
  WarningCircleIcon,
  XIcon,
} from '@phosphor-icons/react';
import type { Variant } from '@/features/dashboard/business/api/products.api';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/shared/utils/cn';
import Image from 'next/image';

const LOW_STOCK_THRESHOLD = 2;

interface VariantCardProps {
  variant: Variant;
  productName: string;
  isProductPublic?: boolean;
  eager?: boolean;
  onClick: () => void;
  onUpdateStock: (variantId: string, newStock: number) => Promise<any>;
}

function getCurrentStock(variant: Variant) {
  if (Array.isArray(variant.inventories) && variant.inventories.length > 0) {
    return variant.inventories.reduce((sum, inv) => sum + Number(inv.stock ?? 0), 0);
  }
  return Number(variant.stock ?? 0);
}

export default function VariantCard({
  variant,
  productName,
  isProductPublic = true,
  eager = false,
  onClick,
  onUpdateStock,
}: VariantCardProps) {
  const currentStock = getCurrentStock(variant);
  const isOutOfStock = currentStock === 0;
  const isLowStock = currentStock > 0 && currentStock <= LOW_STOCK_THRESHOLD;
  const isHiddenInStore = !isProductPublic || !variant.isActive || isOutOfStock;
  const hiddenReason = !isProductPublic
    ? 'Producto oculto en tienda'
    : !variant.isActive
      ? 'Pausado en tienda'
      : 'Agotado · oculto en tienda';

  const [stockInput, setStockInput] = useState(String(currentStock));
  const [isUpdating, setIsUpdating] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const isSavingRef = useRef(false);

  useEffect(() => {
    setStockInput(String(currentStock));
  }, [currentStock]);

  const parsedStock = stockInput.trim() === '' ? NaN : Number.parseInt(stockInput, 10);
  const hasValidDraft = !Number.isNaN(parsedStock) && parsedStock >= 0;
  const isStockModified = hasValidDraft && parsedStock !== currentStock;
  const isDraftLowStock = hasValidDraft && parsedStock > 0 && parsedStock <= LOW_STOCK_THRESHOLD;
  const isDraftOutOfStock = hasValidDraft && parsedStock === 0;

  const stepStock = (delta: number) => {
    const base = hasValidDraft ? parsedStock : currentStock;
    const next = Math.max(0, base + delta);
    setStockInput(String(next));
    setShowSaved(false);
  };

  const handleInputChange = (raw: string) => {
    if (raw === '' || /^\d+$/.test(raw)) {
      setStockInput(raw);
      setShowSaved(false);
    }
  };

  const handleCancelStock = () => {
    setStockInput(String(currentStock));
  };

  const saveStock = async () => {
    if (isSavingRef.current) return;

    if (!hasValidDraft) {
      setStockInput(String(currentStock));
      return;
    }

    if (parsedStock === currentStock) return;

    isSavingRef.current = true;
    setIsUpdating(true);
    try {
      const res = await onUpdateStock(variant.variantId, parsedStock);
      if (res.success) {
        setShowSaved(true);
        window.setTimeout(() => setShowSaved(false), 1800);
      } else {
        setStockInput(String(currentStock));
      }
    } finally {
      isSavingRef.current = false;
      setIsUpdating(false);
    }
  };

  const handleStockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveStock();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      handleCancelStock();
      e.currentTarget.blur();
    }
  };

  const primaryImage = variant.images?.find(image => image.isPrimary)?.content
    || variant.images?.[0]?.content
    || '/placeholder-product.png';

  const statusText = isOutOfStock
    ? 'Agotado'
    : isLowStock
      ? 'Stock bajo'
      : variant.isActive
        ? 'Activo'
        : 'Pausado';

  const statusColorClass = isOutOfStock
    ? 'text-red-600'
    : isLowStock
      ? 'text-amber-600'
      : variant.isActive
        ? 'text-emerald-600'
        : 'text-foreground/55';

  const stockAccentClass = (isStockModified ? isDraftOutOfStock : isOutOfStock)
    ? 'text-red-600'
    : (isStockModified ? isDraftLowStock : isLowStock)
      ? 'text-amber-600'
      : 'text-primary';

  const isHiddenCard = isHiddenInStore && !isOutOfStock;

  const cardSurfaceClass = isOutOfStock
    ? 'border-red-500/25 bg-background shadow-[0_14px_38px_rgba(220,38,38,0.07)] hover:shadow-[0_18px_46px_rgba(220,38,38,0.12)]'
    : isHiddenCard
      ? 'border-dashed border-primary/18 bg-primary/[0.025] shadow-none hover:border-primary/25 hover:bg-primary/[0.04]'
      : 'border-primary/[0.06] bg-background shadow-[0_14px_38px_rgba(9,9,11,0.06)] hover:shadow-[0_18px_46px_rgba(9,9,11,0.09)]';

  const stepperSurfaceClass = (isStockModified ? isDraftOutOfStock : isOutOfStock)
    ? 'bg-red-500/12'
    : (isStockModified ? isDraftLowStock : isLowStock)
      ? 'bg-amber-500/12'
      : 'bg-primary/[0.06]';

  return (
    <article
      onClick={onClick}
      className={cn(
        'group flex cursor-pointer flex-col justify-between rounded-3xl border p-6 transition-all duration-200 hover:-translate-y-0.5',
        cardSurfaceClass
      )}
    >
      {/* 1. Estado de disponibilidad e imagen (escaneo visual rápido) */}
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
                Stock bajo
              </span>
            ) : isHiddenCard ? (
              <span
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary/8 px-3 py-1 text-sm font-medium leading-snug text-primary/70"
                title={hiddenReason}
              >
                <EyeSlashIcon size={16} weight="regular" aria-hidden="true" />
                <span>{!isProductPublic ? 'Oculto en tienda' : 'Pausado · No visible'}</span>
              </span>
            ) : (
              <span className={cn('text-sm font-medium leading-snug sm:text-base', statusColorClass)}>
                {statusText}
              </span>
            )}
          </div>

          <span className="shrink-0 font-mono text-xs font-medium tracking-wide text-foreground/65 tabular-nums sm:text-sm">
            {variant.sku || 'Sin SKU'}
          </span>
        </header>

        <div className="relative aspect-[4/3] w-full overflow-hidden transition-transform duration-300 group-hover:scale-[1.01]">
          {primaryImage !== '/placeholder-product.png' ? (
            <Image
              src={primaryImage}
              alt={variant.name}
              fill
              loading={eager ? 'eager' : undefined}
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className={cn(
                'h-full w-full object-contain p-2 transition-all duration-300',
                isHiddenCard && 'opacity-50 grayscale-[45%] group-hover:opacity-80 group-hover:grayscale-0',
                isOutOfStock && 'opacity-60 grayscale-[35%]'
              )}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-primary/25">
              <PackageIcon size={44} weight="regular" aria-hidden="true" />
              <span className="text-sm font-medium text-foreground/45">Sin imagen</span>
            </div>
          )}
        </div>

        {/* 2. Identificación (producto + variante) con peso visual claro estilo Store */}
        <div className="mt-5">
          <h3
            className={cn(
              'text-xl font-semibold leading-[1.15] tracking-[-0.025em] transition-colors group-hover:text-editorial-blue sm:text-2xl',
              isHiddenCard ? 'text-primary/60' : 'text-primary'
            )}
          >
            {productName} · {variant.name}
          </h3>

          <div className="mt-2 flex flex-col gap-0.5 text-base font-normal leading-relaxed text-foreground/65 sm:text-[17px]">
            <p>
              <span className={cn('font-semibold', isHiddenCard ? 'text-primary/65' : 'text-primary')}>
                Color
              </span>{' '}
              — {variant.color || 'N/A'}
            </p>
            <p>
              <span className={cn('font-semibold', isHiddenCard ? 'text-primary/65' : 'text-primary')}>
                Talla
              </span>{' '}
              — {variant.size || 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Precio (KPI principal) + 4. Control de stock en línea sin saltos de layout */}
      <footer
        onClick={event => event.stopPropagation()}
        className="mt-5 flex items-center justify-between gap-3 border-t border-primary/8 pt-4"
      >
        <div className="min-w-0">
          <span className="sr-only">Precio</span>
          <p
            className={cn(
              'text-2xl font-semibold leading-none tracking-tight tabular-nums sm:text-[1.75rem]',
              isHiddenCard ? 'text-primary/60' : 'text-primary'
            )}
          >
            {formatCurrency(Number(variant.price))}
          </p>
        </div>

        <form
          onSubmit={handleStockSubmit}
          className="flex shrink-0 items-center gap-1.5"
        >
          <label
            htmlFor={`stock-${variant.variantId}`}
            className="sr-only"
          >
            Stock de {variant.name}
          </label>

          {showSaved && !isStockModified && (
            <span
              className="flex size-8 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 animate-in fade-in duration-150"
              aria-label="Stock guardado"
              title="Stock guardado"
            >
              <CheckIcon size={16} weight="bold" aria-hidden="true" />
            </span>
          )}

          {(isStockModified || isUpdating) && (
            <div className="flex items-center gap-1 animate-in fade-in duration-150">
              <button
                type="button"
                onClick={handleCancelStock}
                disabled={isUpdating}
                className="flex size-9 shrink-0 items-center justify-center rounded-full text-foreground/55 transition-colors hover:bg-primary/8 hover:text-primary disabled:opacity-40 cursor-pointer sm:size-8"
                aria-label={`Cancelar cambio de stock de ${variant.name}`}
                title={`Cancelar (actual: ${currentStock})`}
              >
                <XIcon size={15} weight="regular" aria-hidden="true" />
              </button>

              <button
                type="submit"
                disabled={isUpdating || !hasValidDraft}
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-background transition-colors hover:bg-editorial-blue active:scale-95 disabled:opacity-50 cursor-pointer sm:size-8"
                aria-label={`Guardar stock de ${variant.name} (${currentStock} a ${hasValidDraft ? parsedStock : currentStock})`}
                title={`Guardar (${currentStock} → ${hasValidDraft ? parsedStock : currentStock})`}
              >
                {isUpdating ? (
                  <SpinnerGapIcon size={15} className="animate-spin" aria-hidden="true" />
                ) : (
                  <CheckIcon size={15} weight="bold" aria-hidden="true" />
                )}
              </button>
            </div>
          )}

          <div
            className={cn(
              'inline-flex shrink-0 items-center gap-0.5 rounded-full p-1 transition-colors',
              stepperSurfaceClass
            )}
          >
            <button
              type="button"
              onClick={() => stepStock(-1)}
              disabled={isUpdating || (hasValidDraft ? parsedStock <= 0 : currentStock <= 0)}
              aria-label={`Disminuir stock de ${variant.name}`}
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-primary/75 transition-colors hover:bg-background hover:text-primary active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer sm:size-8"
            >
              <MinusIcon size={15} weight="bold" aria-hidden="true" />
            </button>

            <input
              id={`stock-${variant.variantId}`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={stockInput}
              onChange={event => handleInputChange(event.target.value)}
              onKeyDown={handleInputKeyDown}
              aria-label={`Cantidad en stock de ${variant.name}`}
              disabled={isUpdating}
              className={cn(
                'h-9 w-10 rounded-full bg-transparent text-center text-sm font-semibold tabular-nums outline-none transition-colors focus:bg-background sm:h-8',
                stockAccentClass
              )}
            />

            <button
              type="button"
              onClick={() => stepStock(1)}
              disabled={isUpdating}
              aria-label={`Aumentar stock de ${variant.name}`}
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-primary/75 transition-colors hover:bg-background hover:text-primary active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer sm:size-8"
            >
              <PlusIcon size={15} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </form>
      </footer>
    </article>
  );
}
