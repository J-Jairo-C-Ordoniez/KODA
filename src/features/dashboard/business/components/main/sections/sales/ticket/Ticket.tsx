'use client';

import Button from '@/shared/components/Button';
import TicketCard from '@/features/dashboard/business/components/main/sections/sales/ticket/ui/TicketCard';
import { ShoppingBagIcon } from '@phosphor-icons/react';
import { formatCurrency } from '@/lib/formatters';
import type { SaleDiscountType } from '@/lib/saleDiscount';
import type { HydratedCartItem } from '@/features/dashboard/business/hooks/useSalesPOS';

interface ActiveCartTicketProps {
    items?: HydratedCartItem[];
    totalItems?: number;
    subtotal?: number;
    discountTotal?: number;
    total?: number;
    onUpdateQuantity: (variantId: string, quantity: number) => void;
    onUpdateDiscount?: (
        variantId: string,
        discountType: SaleDiscountType | null,
        discountValue: number | null,
    ) => void;
    onRemoveItem: (variantId: string) => void;
    onClearCart: () => void;
    onOpenCheckout: () => void;
    onClose?: () => void;
}

export default function ActiveCartTicket({
    items = [],
    totalItems = 0,
    subtotal = 0,
    discountTotal = 0,
    total,
    onUpdateQuantity,
    onUpdateDiscount,
    onRemoveItem,
    onClearCart,
    onOpenCheckout,
    onClose,
}: ActiveCartTicketProps) {
    const finalTotal = total ?? Math.max(0, subtotal - discountTotal);

    return (
        <aside className="flex h-full flex-col justify-between rounded-3xl border border-primary/10 bg-background p-4 shadow-sm md:rounded-4xl sm:p-6">
            <header>
                <article className="flex items-center justify-between border-b border-primary/10 pb-4 mb-4">
                    <div className="flex items-center gap-2.5">
                        <span className="rounded-xl bg-primary p-2 text-background">
                            <ShoppingBagIcon size={20} weight="fill" />
                        </span>
                        <div>
                            <h3 className="text-base font-medium leading-relaxed text-foreground/75 sm:text-md">
                                Ticket Activo
                            </h3>
                            <p className="text-sm font-medium leading-relaxed text-foreground/50">
                                {totalItems} item{totalItems !== 1 ? 's' : ''} en carrito
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {items.length > 0 && (
                            <Button
                                variant='secondary'
                                onClick={onClearCart}
                                title="Vaciar carrito"
                                className="px-2.5 py-1 text-xs"
                                size='sm'
                            >
                                Vaciar
                            </Button>
                        )}
                        {onClose && (
                            <Button
                                variant='ghost'
                                size='sm'
                                onClick={onClose}
                                className="p-1.5 text-primary/60 hover:text-primary hover:bg-primary/5 rounded-xl cursor-pointer"
                                aria-label="Cerrar ticket"
                            >
                                ✕
                            </Button>
                        )}
                    </div>
                </article>

                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center py-12 text-primary/40">
                        <h4 className="text-base font-medium leading-relaxed text-foreground/75 sm:text-md">
                            El carrito está vacío
                        </h4>
                        <p className="my-2 max-w-md text-sm font-medium leading-relaxed text-foreground/50">
                            Haz clic en cualquier variante del catálogo para agregarla al ticket.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4 max-h-95 overflow-y-auto custom-scrollbar pr-1">
                        {items.map(item => (
                            <TicketCard
                                key={item.variantId}
                                item={item}
                                onUpdateQuantity={onUpdateQuantity}
                                onUpdateDiscount={onUpdateDiscount}
                                onRemoveItem={onRemoveItem}
                            />
                        ))}
                    </div>
                )}
            </header>

            <footer className="mt-4 space-y-4 border-t border-primary/10 pt-4">
                <div className="space-y-1.5">
                    <div className={`flex justify-between text-sm font-medium leading-relaxed text-foreground/50 ${discountTotal > 0 ? '' : 'pb-4'}`}>
                        <span>Subtotal ({totalItems} item{totalItems !== 1 ? 's' : ''})</span>
                        <span>{formatCurrency(subtotal)}</span>
                    </div>
                    {discountTotal > 0 && (
                        <div className="flex justify-between pb-4 text-sm font-medium leading-relaxed text-emerald-600">
                            <span>Descuentos</span>
                            <span className="tabular-nums">-{formatCurrency(discountTotal)}</span>
                        </div>
                    )}
                    <div className="flex justify-between border-t border-primary/10 pt-4 text-base font-medium leading-relaxed text-foreground/75 sm:text-md">
                        <span>Total a cobrar</span>
                        <span className="text-xl font-bold text-primary">{formatCurrency(finalTotal)}</span>
                    </div>
                </div>

                <Button
                    variant='primary'
                    onClick={onOpenCheckout}
                    disabled={items.length === 0}
                    className='w-full'
                >
                    Cobrar · {formatCurrency(finalTotal)}
                </Button>
            </footer>
        </aside>
    );
}
