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
    { value: 'fixed', label: '$ desc', placeholder: 'Ej: 5000' },
    { value: 'negotiated', label: 'Final $', placeholder: 'Precio final' },
];

export default function TicketCard({
    item,
    onUpdateQuantity,
    onRemoveItem,
    onUpdateDiscount,
}: TicketCardProps) {
    const hasDiscount = item.discountAmount > 0;
    const [isEditingDiscount, setIsEditingDiscount] = useState(false);
    const [selectedType, setSelectedType] = useState<SaleDiscountType>(
        item.discountType ?? 'percentage',
    );
    const [rawValue, setRawValue] = useState<string>(
        item.discountValue !== null && item.discountValue !== undefined
            ? String(item.discountValue)
            : '',
    );

    const parsedValue = rawValue.trim() === '' ? null : Number(rawValue);
    const preview = calculateItemDiscount(item.price, selectedType, parsedValue);

    const handleOpenDiscount = () => {
        if (!isEditingDiscount) {
            setSelectedType(item.discountType ?? 'percentage');
            setRawValue(
                item.discountValue !== null && item.discountValue !== undefined
                    ? String(item.discountValue)
                    : '',
            );
        }
        setIsEditingDiscount(prev => !prev);
    };

    const handleValueChange = (nextValue: string) => {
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

    const activeOption = DISCOUNT_OPTIONS.find(o => o.value === selectedType)!;

    return (
        <article className="space-y-2.5 rounded-2xl border border-primary/10 bg-background p-3 transition-all hover:border-primary/20">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-primary/10 bg-background">
                        <Image
                            src={item.image}
                            alt={item.variantName}
                            fill
                            sizes="44px"
                            className="object-contain p-1"
                        />
                    </div>
                    <div className="min-w-0 flex-1">
                        <h4 className="truncate text-sm font-medium leading-relaxed text-foreground/75">
                            {item.productName} · {item.variantName}
                        </h4>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-sm font-medium leading-relaxed">
                            {hasDiscount ? (
                                <>
                                    <span className="text-xs text-foreground/40 line-through tabular-nums">
                                        {formatCurrency(item.price)}
                                    </span>
                                    <span className="text-xs font-bold text-emerald-600 tabular-nums">
                                        {formatCurrency(item.finalPrice)} c/u
                                    </span>
                                </>
                            ) : (
                                <span className="text-foreground/50 tabular-nums">
                                    {formatCurrency(item.price)} c/u
                                </span>
                            )}
                            {onUpdateDiscount && (
                                <button
                                    type="button"
                                    onClick={handleOpenDiscount}
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                                        hasDiscount
                                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                            : 'bg-primary/5 text-primary/60 hover:bg-primary/10 hover:text-primary'
                                    }`}
                                    title="Aplicar descuento"
                                >
                                    <TagIcon size={11} weight="bold" />
                                    {hasDiscount ? `-${formatCurrency(item.discountAmount)}` : 'Desc.'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                    <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.variantId, item.quantity - 1)}
                        className="w-7 h-7 rounded-lg bg-background border border-primary/10 hover:bg-foreground-muted/60 text-primary flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Disminuir cantidad"
                    >
                        <MinusIcon size={12} weight="bold" />
                    </button>
                    <span className="w-6 text-center font-mono text-xs font-bold text-primary">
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
                        className="w-7 h-7 rounded-lg bg-background border border-primary/10 hover:bg-foreground-muted/60 text-primary flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-background"
                        aria-label="Aumentar cantidad"
                    >
                        <PlusIcon size={12} weight="bold" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onRemoveItem(item.variantId)}
                        className="w-7 h-7 rounded-lg text-primary/40 hover:text-accent-red hover:bg-accent-red/10 flex items-center justify-center transition-colors cursor-pointer ml-1"
                        title="Eliminar de ticket"
                    >
                        <TrashIcon size={18} />
                    </button>
                </div>
            </div>

            {isEditingDiscount && onUpdateDiscount && (
                <div className="space-y-2 rounded-xl border border-primary/10 bg-primary/[0.02] p-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex rounded-lg border border-primary/10 bg-background p-0.5">
                            {DISCOUNT_OPTIONS.map(option => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => handleTypeChange(option.value)}
                                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                        selectedType === option.value
                                            ? 'bg-primary text-background'
                                            : 'text-foreground/60 hover:text-primary'
                                    }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={handleClearDiscount}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground/50 hover:text-red-600 cursor-pointer"
                            title="Quitar descuento"
                        >
                            <XIcon size={12} weight="bold" />
                            Quitar
                        </button>
                    </div>

                    <input
                        type="number"
                        min={0}
                        max={selectedType === 'percentage' ? 100 : item.price}
                        step="any"
                        value={rawValue}
                        onChange={e => handleValueChange(e.target.value)}
                        placeholder={activeOption.placeholder}
                        className="w-full rounded-lg border border-primary/10 bg-background px-2.5 py-1.5 text-xs font-medium text-primary outline-none focus:border-primary/30 focus:ring-2 focus:ring-primary/5"
                    />

                    {!preview.isValid && (
                        <p className="text-[11px] font-medium text-red-600">
                            {selectedType === 'percentage'
                                ? 'Debe estar entre 0% y 100%.'
                                : `No puede superar ${formatCurrency(item.price)}.`}
                        </p>
                    )}
                </div>
            )}
        </article>
    );
}
