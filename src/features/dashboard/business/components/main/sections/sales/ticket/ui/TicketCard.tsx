'use client';

import { useState } from 'react';
import Image from 'next/image';
import { MinusIcon, PlusIcon, TagIcon, TrashIcon, XIcon } from '@phosphor-icons/react';
import { formatCurrency } from '@/lib/formatters';
import { calculateItemDiscount, type SaleDiscountType } from '@/lib/saleDiscount';
import type { HydratedCartItem } from '@/features/dashboard/business/hooks/useSalesPOS';

interface TicketCardProps {
  item: HydratedCartItem;
  onUpdateQuantity: (variantId: string, quantity: number) => void;
  onRemoveItem: (variantId: string) => void;
  onUpdateDiscount?: (
    variantId: string,
    discountType: SaleDiscountType | null,
    discountValue: number | null,
  ) => void;
}

const DISCOUNT_OPTIONS: Array<{ value: SaleDiscountType; label: string; placeholder: string }> = [
  { value: 'percentage', label: '%', placeholder: 'Ej: 10' },
  { value: 'fixed', label: '$ desc', placeholder: 'Ej: 5.000' },
  { value: 'negotiated', label: 'Final $', placeholder: 'Ej: 90.000' },
];

function formatMoneyInput(digits: string): string {
  if (!digits) return '';
  const cleaned = digits.replace(/^0+(?=\d)/, '');
  if (!cleaned) return '0';
  return cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function TicketCard({
  item,
  onUpdateQuantity,
  onRemoveItem,
  onUpdateDiscount,
}: TicketCardProps) {
  const hasDiscount = item.discountAmount > 0;
  const lineTotal = item.finalPrice * item.quantity;
  const lineBaseTotal = item.price * item.quantity;

  const [isEditingDiscount, setIsEditingDiscount] = useState(false);
  const [selectedType, setSelectedType] = useState<SaleDiscountType>(
    item.discountType ?? 'percentage',
  );
  const [rawValue, setRawValue] = useState<string>(
    item.discountValue !== null && item.discountValue !== undefined
      ? String(item.discountValue)
      : '',
  );

  const isMoneyMode = selectedType !== 'percentage';
  const parsedValue = rawValue.trim() === '' ? null : Number(rawValue);
  const preview = calculateItemDiscount(item.price, selectedType, parsedValue);

  const handleOpenDiscount = () => {
    if (!isEditingDiscount) {
      const nextType = item.discountType ?? 'percentage';
      setSelectedType(nextType);
      setRawValue(
        item.discountValue !== null && item.discountValue !== undefined
          ? nextType === 'percentage'
            ? String(item.discountValue)
            : String(Math.round(item.discountValue))
          : '',
      );
    }
    setIsEditingDiscount((prev) => !prev);
  };

  const handleValueChange = (input: string) => {
    if (isMoneyMode) {
      const digits = input.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
      setRawValue(digits);
      if (!onUpdateDiscount) return;
      if (digits === '') {
        onUpdateDiscount(item.variantId, null, null);
        return;
      }
      const num = Number(digits);
      if (!Number.isFinite(num) || num < 0) return;
      const check = calculateItemDiscount(item.price, selectedType, num);
      if (!check.isValid) return;
      onUpdateDiscount(item.variantId, selectedType, num);
      return;
    }

    const sanitized = input.replace(',', '.').replace(/[^0-9.]/g, '');
    const parts = sanitized.split('.');
    const nextValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
    setRawValue(nextValue);
    if (!onUpdateDiscount) return;
    if (nextValue.trim() === '') {
      onUpdateDiscount(item.variantId, null, null);
      return;
    }
    const num = Number(nextValue);
    if (!Number.isFinite(num) || num < 0) return;
    const check = calculateItemDiscount(item.price, selectedType, num);
    if (!check.isValid) return;
    onUpdateDiscount(item.variantId, selectedType, num);
  };

  const handleTypeChange = (type: SaleDiscountType) => {
    setSelectedType(type);
    setRawValue('');
    onUpdateDiscount?.(item.variantId, null, null);
  };

  const handleClearDiscount = () => {
    setRawValue('');
    onUpdateDiscount?.(item.variantId, null, null);
    setIsEditingDiscount(false);
  };

  const activeOption = DISCOUNT_OPTIONS.find((o) => o.value === selectedType)!;

  return (
    <li className="space-y-3 py-4 first:pt-0 last:pb-0">
      {/* Fila principal estilo StoreSearchSuggestions */}
      <div className="flex items-center gap-3.5">
        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-[#f5f5f7]">
          <Image
            src={item.image}
            alt={item.variantName}
            fill
            sizes="64px"
            className="object-contain object-center p-1.5"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-0.5">
          <h4 className="truncate text-base font-medium leading-snug tracking-tight text-primary">
            {item.productName}
          </h4>
          <p className="truncate text-sm font-normal leading-relaxed text-foreground/60">
            {item.variantName}
            {item.size?.trim() && item.size.trim().toUpperCase() !== 'N/A'
              ? ` · Talla ${item.size.trim().toUpperCase()}`
              : ''}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p
            className={`text-base font-semibold leading-none tracking-tight tabular-nums ${
              hasDiscount ? 'text-emerald-600' : 'text-primary'
            }`}
          >
            {formatCurrency(lineTotal)}
          </p>
          {hasDiscount && (
            <p className="mt-1 text-xs font-normal text-foreground/40 line-through tabular-nums">
              {formatCurrency(lineBaseTotal)}
            </p>
          )}
        </div>
      </div>

      {/* Fila de acciones: descuento con mayor peso visual + stepper + eliminar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {onUpdateDiscount ? (
          <button
            type="button"
            onClick={handleOpenDiscount}
            aria-expanded={isEditingDiscount}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              hasDiscount
                ? 'bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/18'
                : isEditingDiscount
                  ? 'bg-[#4c83df]/18 text-[#2f66c4]'
                  : 'bg-[#4c83df]/10 text-[#4c83df] hover:bg-[#4c83df]/16'
            }`}
            title="Aplicar descuento a esta prenda"
          >
            <TagIcon size={14} weight="regular" aria-hidden="true" />
            <span>
              {hasDiscount
                ? `Desc. -${formatCurrency(item.discountAmount)} c/u`
                : 'Descuento'}
            </span>
          </button>
        ) : (
          <span />
        )}

        <div className="flex shrink-0 items-center gap-1.5">
          <div className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-primary/[0.06] p-0.5">
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.variantId, item.quantity - 1)}
              aria-label="Disminuir cantidad"
              className="flex size-7 items-center justify-center rounded-full text-primary/75 transition-colors hover:bg-background hover:text-primary active:scale-95 cursor-pointer"
            >
              <MinusIcon size={13} weight="bold" aria-hidden="true" />
            </button>
            <span className="w-6 text-center text-xs font-semibold text-primary tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => {
                if (item.quantity >= item.stock) return;
                onUpdateQuantity(item.variantId, item.quantity + 1);
              }}
              disabled={item.quantity >= item.stock}
              title={
                item.quantity >= item.stock
                  ? `Stock máximo alcanzado (${item.stock})`
                  : 'Aumentar cantidad'
              }
              aria-label="Aumentar cantidad"
              className="flex size-7 items-center justify-center rounded-full text-primary/75 transition-colors hover:bg-background hover:text-primary active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
            >
              <PlusIcon size={13} weight="bold" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onRemoveItem(item.variantId)}
            aria-label={`Eliminar ${item.productName} ${item.variantName} del ticket`}
            title="Eliminar del ticket"
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-foreground/45 transition-colors hover:bg-red-500/10 hover:text-red-600 cursor-pointer"
          >
            <TrashIcon size={16} weight="regular" aria-hidden="true" />
          </button>
        </div>
      </div>

      {isEditingDiscount && onUpdateDiscount && (
        <div className="space-y-1.5 pt-1 animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <div className="flex min-w-0 flex-1 items-center overflow-hidden rounded-2xl border border-primary/15 bg-background transition-colors focus-within:border-[#4c83df] focus-within:ring-2 focus-within:ring-[#4c83df]/20">
              <select
                aria-label="Tipo de descuento"
                value={selectedType}
                onChange={(e) => handleTypeChange(e.target.value as SaleDiscountType)}
                className="shrink-0 border-r border-primary/10 bg-transparent py-2.5 pl-3 pr-2 text-xs font-semibold text-primary outline-none cursor-pointer"
              >
                {DISCOUNT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <input
                type="text"
                inputMode={isMoneyMode ? 'numeric' : 'decimal'}
                value={isMoneyMode ? formatMoneyInput(rawValue) : rawValue}
                onChange={(e) => handleValueChange(e.target.value)}
                placeholder={activeOption.placeholder}
                aria-label="Valor del descuento"
                className="w-full min-w-0 bg-transparent px-3 py-2.5 text-sm font-medium text-primary placeholder:text-foreground/40 outline-none tabular-nums"
              />
            </div>

            <button
              type="button"
              onClick={handleClearDiscount}
              aria-label="Quitar descuento"
              title="Quitar descuento"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/7 text-foreground/60 transition-colors hover:bg-red-500/10 hover:text-red-600 cursor-pointer"
            >
              <XIcon size={15} weight="bold" aria-hidden="true" />
            </button>
          </div>

          {!preview.isValid && (
            <p className="text-xs font-medium text-red-600">
              {selectedType === 'percentage'
                ? 'Debe estar entre 0% y 100%.'
                : `No puede superar ${formatCurrency(item.price)}.`}
            </p>
          )}
        </div>
      )}
    </li>
  );
}
